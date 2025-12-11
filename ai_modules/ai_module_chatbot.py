import sys

def get_smart_reply(user_message):
    msg = user_message.lower()
    
    # Simple Keyword Matching (Basic AI)
    if "hello" in msg or "hi" in msg:
        return "Hello! I am your SmartVisa AI Assistant. How can I help? 👋"
        
    elif "cost" in msg or "fee" in msg or "price" in msg:
        return "Visa costs vary: Canada (~$150), UK (~£490), USA (~$185). Check the Cost Estimator for details!"
        
    elif "document" in msg or "requirement" in msg:
        return "Key Documents: Passport, Transcripts, Bank Statement, and IELTS Score."
        
    elif "ielts" in msg or "score" in msg:
        return "Generally, 6.0 to 6.5 Band is required for Bachelors and Masters."
        
    elif "time" in msg or "process" in msg:
        return "Processing time is usually 4-8 weeks depending on the country."
        
    else:
        return f"I am still learning! You asked: '{user_message}'. Try asking about 'Fees' or 'Documents'."

if __name__ == "__main__":
    # Check if message argument exists
    if len(sys.argv) > 1:
        # Join all arguments to form the full sentence
        full_message = " ".join(sys.argv[1:])
        print(get_smart_reply(full_message))
    else:
        print("System: No message received from user.")