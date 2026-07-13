-- Fix Supabase to create notifications when invite codes are used
-- This will make friend requests work properly

-- 1. First, create a notifications table if it doesn't exist
CREATE TABLE IF NOT EXISTS notifications (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    type text NOT NULL,
    from_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    to_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    message text NOT NULL,
    memory_id uuid DEFAULT NULL,
    read boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- 2. Enable RLS on notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- 3. Create RLS policies for notifications
DROP POLICY IF EXISTS "Users can read own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can insert notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;

CREATE POLICY "Users can read own notifications" ON notifications
    FOR SELECT USING (auth.uid() = to_user_id);

CREATE POLICY "Users can insert notifications" ON notifications
    FOR INSERT WITH CHECK (auth.uid() = from_user_id);

CREATE POLICY "Users can update own notifications" ON notifications
    FOR UPDATE USING (auth.uid() = to_user_id);

-- 4. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_notifications_to_user ON notifications(to_user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_from_user ON notifications(from_user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);

-- 5. Update the use_invite_code function to create notifications
DROP FUNCTION IF EXISTS use_invite_code(text, uuid);

CREATE OR REPLACE FUNCTION use_invite_code(code_to_use text, joining_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    code_owner_id uuid;
    notification_id uuid;
BEGIN
    -- Find who owns this invite code
    SELECT invite_codes.user_id INTO code_owner_id
    FROM invite_codes
    WHERE invite_codes.code = code_to_use
    AND invite_codes.is_active = true;
    
    -- Check if code exists
    IF code_owner_id IS NULL THEN
        RETURN jsonb_build_object(
            'success', false,
            'message', 'Invalid invite code'
        );
    END IF;
    
    -- Check if user is trying to use their own code
    IF code_owner_id = joining_user_id THEN
        RETURN jsonb_build_object(
            'success', false,
            'message', 'Cannot use your own invite code'
        );
    END IF;
    
    -- Update usage count
    UPDATE invite_codes 
    SET used_count = used_count + 1,
        updated_at = now()
    WHERE invite_codes.code = code_to_use;
    
    -- Create friend request notification
    INSERT INTO notifications (
        type,
        from_user_id,
        to_user_id,
        message,
        read,
        created_at
    ) VALUES (
        'friend_request',
        joining_user_id,
        code_owner_id,
        'Someone wants to be your friend (used your invite code)',
        false,
        now()
    ) RETURNING id INTO notification_id;
    
    -- Return success with notification info
    RETURN jsonb_build_object(
        'success', true,
        'message', 'Friend request sent successfully',
        'code_owner_id', code_owner_id,
        'notification_id', notification_id
    );
END;
$$;

-- 6. Create a function to get notifications for a user
CREATE OR REPLACE FUNCTION get_user_notifications(user_id uuid)
RETURNS TABLE (
    id uuid,
    type text,
    from_user_id uuid,
    to_user_id uuid,
    message text,
    memory_id uuid,
    read boolean,
    created_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        n.id,
        n.type,
        n.from_user_id,
        n.to_user_id,
        n.message,
        n.memory_id,
        n.read,
        n.created_at
    FROM notifications n
    WHERE n.to_user_id = get_user_notifications.user_id
    ORDER BY n.created_at DESC;
END;
$$;

-- 7. Test the updated function
SELECT use_invite_code('310FEEC8', '12345678-1234-1234-1234-123456789012'::uuid) as test_result;

-- 8. Check if notification was created
SELECT 
    'Notification created:' as status,
    type,
    message,
    from_user_id,
    to_user_id,
    created_at
FROM notifications 
WHERE to_user_id = '362b2492-4a12-4a99-8b75-db1fb9912783'::uuid
ORDER BY created_at DESC
LIMIT 1;
