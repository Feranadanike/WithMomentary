-- Update use_invite_code function to create friend requests instead of automatic friendships
CREATE OR REPLACE FUNCTION use_invite_code(code_to_use text, joining_user_id uuid)
RETURNS json AS $$
DECLARE
  invite_owner_id uuid;
  friendship_exists boolean;
  friend_request_exists boolean;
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
  
  -- Check if friend request already exists
  SELECT EXISTS(
    SELECT 1 FROM friends 
    WHERE user_id = joining_user_id AND friend_id = invite_owner_id AND status = 'pending'
  ) INTO friend_request_exists;
  
  IF friend_request_exists THEN
    RETURN json_build_object('success', false, 'error', 'Friend request already sent');
  END IF;
  
  -- Create friend request (pending status)
  INSERT INTO friends (user_id, friend_id, status)
  VALUES (joining_user_id, invite_owner_id, 'pending');
  
  -- Update invite code usage count
  UPDATE invite_codes 
  SET used_count = used_count + 1 
  WHERE code = code_to_use;
  
  -- Create notification for invite code owner
  INSERT INTO notifications (type, from_user_id, to_user_id, message, read)
  VALUES (
    'friend_request',
    joining_user_id,
    invite_owner_id,
    'Someone used your invite code and sent you a friend request',
    false
  );
  
  -- Return success
  RETURN json_build_object(
    'success', true, 
    'message', 'Friend request sent! The user will be notified and can accept your request.'
  );
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('success', false, 'error', 'Failed to process invite code');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION use_invite_code(text, uuid) TO authenticated;

