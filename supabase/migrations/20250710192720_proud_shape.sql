/*
  # Add function to properly delete auth users
  
  This function allows users to delete their own auth account
  after cleaning up their profile data.
*/

-- Function to delete current user's auth account
CREATE OR REPLACE FUNCTION delete_current_user()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only allow users to delete their own account
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  -- Delete the auth user (this will cascade to profile due to foreign key)
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION delete_current_user() TO authenticated;