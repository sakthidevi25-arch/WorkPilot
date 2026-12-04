# Palindrome Program in Python
# A palindrome reads the same forward and backward.

text = input("Enter a word or sentence: ")

# Remove spaces and make the text lowercase
cleaned_text = text.replace(" ", "").lower()

# Reverse the text
reversed_text = cleaned_text[::-1]

# Compare the original and reversed text
if cleaned_text == reversed_text:
    print("It is a palindrome.")
else:
    print("It is not a palindrome.")
