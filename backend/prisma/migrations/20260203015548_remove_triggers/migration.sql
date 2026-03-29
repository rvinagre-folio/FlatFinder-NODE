DROP TRIGGER IF EXISTS tr_new_message_update_thread ON "Message";
DROP FUNCTION IF EXISTS update_thread_on_new_message();