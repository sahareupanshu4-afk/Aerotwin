
import numpy as np

def calculate_mae(actual, predicted):
    actual = np.array(actual)
    predicted = np.array(predicted)

    return np.mean(np.abs(actual - predicted))


def calculate_rmse(actual, predicted):
    actual = np.array(actual)
    predicted = np.array(predicted)

    return np.sqrt(np.mean((actual - predicted) ** 2))
if __name__ == "__main__":

    actual = [10, 20, 30, 40]
    predicted = [12, 18, 29, 41]

    print("MAE:", calculate_mae(actual, predicted))
    print("RMSE:", calculate_rmse(actual, predicted))