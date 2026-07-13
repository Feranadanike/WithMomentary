-- ============================================
-- FIX NOTIFICATIONS AND FRIEND REQUEST ACCEPTANCE
-- Run this in your Supabase SQL Editor
-- ============================================

-- First, let's update the use_invite_code function to include the user's name in the notification
-- and store the friend request ID for acceptance

DROP FUNCTION IF EXISTS use_invite_code(text, uuid);

CREATE FUNCTION use_invite_code(code_to_use text, joining_user_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  invite_owner_id uuid;
  friendship_exists boolean;
  friend_request_id uuid;
  joining_user_name text;
  result json;
BEGIN
  -- Find the owner of the invite code
  SELECT user_id INTO invite_owner_id
  FROM invite_codes
  WHERE code = code_to_use AND is_active = true;
  
  -- If code doesn't exist or is inactive
  IF invite_owner_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Invalid or expired invite code');
  END IF;
  
  -- Check if user is trying to use their own code
  IF invite_owner_id = joining_user_id THEN
    RETURN json_build_object('success', false, 'error', 'You cannot use your own invite code');
  END IF;
  
  -- Check if friendship already exists
  SELECT EXISTS(
    SELECT 1 FROM friends 
    WHERE (user_id = invite_owner_id AND friend_id = joining_user_id)
       OR (user_id = joining_user_id AND friend_id = invite_owner_id)
  ) INTO friendship_exists;
  
  IF friendship_exists THEN
    RETURN json_build_object('success', false, 'error', 'You are already friends with this user');
  END IF;
  
  -- Get the joining user's name for the notification
  SELECT name INTO joining_user_name
  FROM profiles
  WHERE id = joining_user_id;
  
  -- Create friend request (pending status) and get the ID
  INSERT INTO friends (user_id, friend_id, status)
  VALUES (joining_user_id, invite_owner_id, 'pending')
  RETURNING id INTO friend_request_id;
  
  -- Update invite code usage count
  UPDATE invite_codes 
  SET used_count = used_count + 1 
  WHERE code = code_to_use;
  
  -- Create notification for invite code owner with proper message and friend request ID
  INSERT INTO notifications (type, from_user_id, to_user_id, message, action_url)
  VALUES (
    'friend_request',
    joining_user_id,
    invite_owner_id,
    COALESCE(joining_user_name, 'Someone') || ' wants to be your friend using your invite code!',
    'friend_request:' || friend_request_id::text
  );
  
  RETURN json_build_object(
    'success', true, 
    'message', 'Friend request sent successfully!',
    'friend_id', invite_owner_id,
    'friend_request_id', friend_request_id
  );
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION use_invite_code(text, uuid) TO authenticated;

-- Also update the get_user_notifications function to include profile information
DROP FUNCTION IF EXISTS get_user_notifications(uuid);

CREATE FUNCTION get_user_notifications(user_id uuid)
RETURNS TABLE(
  id uuid,
  type text,
  from_user_id uuid,
  to_user_id uuid,
  memory_id uuid,
  message text,
  read boolean,
  action_url text,
  created_at timestamptz,
  from_user_name text,
  from_user_avatar text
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
    n.memory_id, 
    n.message, 
    n.read, 
    n.action_url, 
    n.created_at,
    p.name as from_user_name,
    p.avatar as from_user_avatar
  FROM notifications n
  LEFT JOIN profiles p ON p.id = n.from_user_id
  WHERE n.to_user_id = get_user_notifications.user_id
  ORDER BY n.created_at DESC;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_user_notifications(uuid) TO authenticated;

SELECT 'Notifications and friend request acceptance fixed!' as result;
