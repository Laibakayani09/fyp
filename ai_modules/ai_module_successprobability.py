import sys

def predict_success(name, gpa, test_score):
    gpa = float(gpa)
    test_score = float(test_score)
    probability = (gpa * 0.6 + test_score * 0.4) / 4.0 * 100
    return round(probability, 2)

if __name__ == "__main__":
    # Command line arguments
    if len(sys.argv) == 4:
        _, name, gpa, test_score = sys.argv
        print(predict_success(name, gpa, test_score))
