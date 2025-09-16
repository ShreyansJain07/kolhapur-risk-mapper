from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.regularizers import l2

# Import constants
from .data_preprocessor import SEQUENCE_LENGTH, FEATURE_COLS, TARGET_COLS

def build_lstm_model(input_shape):
    """Builds the LSTM model architecture.

    Args:
        input_shape: Tuple specifying the input shape (sequence_length, num_features).

    Returns:
        A compiled Keras LSTM model.
    """
    num_features = input_shape[1]
    num_targets = len(TARGET_COLS)

    model = Sequential(
        [
            LSTM(
                units=100, # Increased units
                activation='tanh', # Standard activation for LSTM
                return_sequences=True, # Return sequences for stacking LSTM layers
                input_shape=input_shape,
                kernel_regularizer=l2(0.001) # L2 regularization
            ),
            Dropout(0.3), # Increased dropout
            LSTM(
                units=80, # Second LSTM layer
                activation='tanh',
                return_sequences=False, # Only return the last output
                kernel_regularizer=l2(0.001)
            ),
            Dropout(0.3),
            Dense(units=50, activation='relu'), # Dense layer before output
            Dropout(0.2),
            Dense(units=num_targets) # Output layer with units = number of risk types
        ]
    )

    model.compile(optimizer='adam', loss='mean_squared_error')
    print("LSTM Model Summary:")
    model.summary()
    return model

if __name__ == '__main__':
    # Example of building the model
    # Define hypothetical input shape based on constants
    example_input_shape = (SEQUENCE_LENGTH, len(FEATURE_COLS))
    model = build_lstm_model(example_input_shape)
    print("\nLSTM model built successfully (example)." )
