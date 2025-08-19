import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  Alert, 
  TextInput, 
  Platform, 
  Keyboard,
  Pressable
} from 'react-native';

const Timer = () => {
  // Internal state for raw input values
  const [hoursInput, setHoursInput] = useState('00');
  const [minutesInput, setMinutesInput] = useState('00');
  const [secondsInput, setSecondsInput] = useState('00');
  
  // Formatted display values
  const [hours, setHours] = useState('00');
  const [minutes, setMinutes] = useState('00');
  const [seconds, setSeconds] = useState('00');
  
  const [isRunning, setIsRunning] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [isEditing, setIsEditing] = useState(true);
  const intervalRef = useRef(null);
  
  // Refs for TextInputs to manage focus
  const hoursInputRef = useRef(null);
  const minutesInputRef = useRef(null);
  const secondsInputRef = useRef(null);

  // Format number to always be 2 digits
  const formatNumber = (number) => {
    const parsed = parseInt(number, 10) || 0;
    return parsed.toString().padStart(2, '0');
  };

  // Handle input change for hours
  const handleHoursChange = (text) => {
    // Save the raw input
    setHoursInput(text);
    
    // Process only numeric input
    const numericValue = text.replace(/[^0-9]/g, '');
    
    if (numericValue === '') {
      setHours('00');
    } else {
      // Convert to number and limit to 23
      let value = parseInt(numericValue, 10);
      if (value > 23) value = 23;
      
      // Format and set the display value
      setHours(formatNumber(value));
      
      // Auto-advance to minutes when 2 digits are entered or value > 9
      if (numericValue.length >= 2 || value > 9) {
        minutesInputRef.current?.focus();
      }
    }
  };

  // Handle input change for minutes
  const handleMinutesChange = (text) => {
    // Save the raw input
    setMinutesInput(text);
    
    // Process only numeric input
    const numericValue = text.replace(/[^0-9]/g, '');
    
    if (numericValue === '') {
      setMinutes('00');
    } else {
      // Convert to number and limit to 59
      let value = parseInt(numericValue, 10);
      if (value > 59) value = 59;
      
      // Format and set the display value
      setMinutes(formatNumber(value));
      
      // Auto-advance to seconds when 2 digits are entered or value > 9
      if (numericValue.length >= 2 || value > 9) {
        secondsInputRef.current?.focus();
      }
    }
  };

  // Handle input change for seconds
  const handleSecondsChange = (text) => {
    // Save the raw input
    setSecondsInput(text);
    
    // Process only numeric input
    const numericValue = text.replace(/[^0-9]/g, '');
    
    if (numericValue === '') {
      setSeconds('00');
    } else {
      // Convert to number and limit to 59
      let value = parseInt(numericValue, 10);
      if (value > 59) value = 59;
      
      // Format and set the display value
      setSeconds(formatNumber(value));
      
      // Dismiss keyboard when 2 digits are entered or value > 9
      if (numericValue.length >= 2 || value > 9) {
        Keyboard.dismiss();
      }
    }
  };

  // Calculate total seconds from hours, minutes and seconds
  const calculateTotalSeconds = () => {
    const h = parseInt(hours, 10) || 0;
    const m = parseInt(minutes, 10) || 0;
    const s = parseInt(seconds, 10) || 0;
    return h * 3600 + m * 60 + s;
  };

  // Start the timer
  const startTimer = () => {
    if (isEditing) {
      const total = calculateTotalSeconds();
      if (total <= 0) {
        // Show alert and focus the hours input to help users set a time
        Alert.alert('Timer Empty', 'Please set a valid time greater than zero');
        setTimeout(() => hoursInputRef.current?.focus(), 100);
        return;
      }
      
      // Hide keyboard if it's open
      Keyboard.dismiss();
      
      // Set total seconds and switch to countdown mode
      setTotalSeconds(total);
      setIsEditing(false);
    }
    setIsRunning(true);
  };

  // Pause the timer
  const pauseTimer = () => {
    setIsRunning(false);
  };

  // Reset the timer
  const resetTimer = () => {
    // Stop the timer and go back to editing mode
    setIsRunning(false);
    setIsEditing(true);
    
    // Reset all values
    setHours('00');
    setMinutes('00');
    setSeconds('00');
    setHoursInput('00');
    setMinutesInput('00');
    setSecondsInput('00');
    setTotalSeconds(0);
    
    // Focus the hours input after a short delay
    setTimeout(() => {
      if (hoursInputRef.current) {
        hoursInputRef.current.focus();
        hoursInputRef.current.setNativeProps({ text: '' });
      }
    }, 100);
  };
  
  // Handle container tap to help users tap in the field
  const handleContainerTap = (field) => {
    if (isEditing) {
      if (field === 'hours') hoursInputRef.current?.focus();
      if (field === 'minutes') minutesInputRef.current?.focus();
      if (field === 'seconds') secondsInputRef.current?.focus();
    }
  };

  // Format remaining time as hh:mm:ss
  useEffect(() => {
    if (!isEditing) {
      const h = Math.floor(totalSeconds / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;
      
      setHours(formatNumber(h));
      setMinutes(formatNumber(m));
      setSeconds(formatNumber(s));
    }
  }, [totalSeconds, isEditing]);

  // Timer countdown logic
  useEffect(() => {
    if (isRunning) {
      // Clear any existing intervals just in case
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      intervalRef.current = setInterval(() => {
        setTotalSeconds(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            setIsEditing(true);
            Alert.alert('Time\'s Up!', 'Your countdown timer has finished.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning]);
  
  // Initialize inputs when app first loads
  useEffect(() => {
    // Set initial focus after component mounts
    setTimeout(() => {
      if (isEditing && hoursInputRef.current) {
        hoursInputRef.current.focus();
      }
    }, 500);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.displayContainer}>
        {isEditing ? (
          <Pressable 
            style={styles.inputContainer}
            onPress={() => hoursInputRef.current?.focus()}
          >
            <Pressable 
              style={styles.inputWrapper} 
              onPress={() => handleContainerTap('hours')}
            >
              <TextInput
                ref={hoursInputRef}
                style={styles.input}
                value={hoursInput === '00' ? '' : hoursInput}
                onChangeText={handleHoursChange}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="00"
                placeholderTextColor="#999"
                selectTextOnFocus={true}
                onFocus={() => {
                  if (hoursInput === '00') {
                    setHoursInput('');
                  }
                }}
                onBlur={() => {
                  if (hoursInput === '' || hoursInput === '0') {
                    setHoursInput('00');
                  }
                }}
              />
            </Pressable>
            <Text style={styles.separator}>:</Text>
            <Pressable 
              style={styles.inputWrapper} 
              onPress={() => handleContainerTap('minutes')}
            >
              <TextInput
                ref={minutesInputRef}
                style={styles.input}
                value={minutesInput === '00' ? '' : minutesInput}
                onChangeText={handleMinutesChange}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="00"
                placeholderTextColor="#999"
                selectTextOnFocus={true}
                onFocus={() => {
                  if (minutesInput === '00') {
                    setMinutesInput('');
                  }
                }}
                onBlur={() => {
                  if (minutesInput === '' || minutesInput === '0') {
                    setMinutesInput('00');
                  }
                }}
              />
            </Pressable>
            <Text style={styles.separator}>:</Text>
            <Pressable 
              style={styles.inputWrapper} 
              onPress={() => handleContainerTap('seconds')}
            >
              <TextInput
                ref={secondsInputRef}
                style={styles.input}
                value={secondsInput === '00' ? '' : secondsInput}
                onChangeText={handleSecondsChange}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="00"
                placeholderTextColor="#999"
                selectTextOnFocus={true}
                onFocus={() => {
                  if (secondsInput === '00') {
                    setSecondsInput('');
                  }
                }}
                onBlur={() => {
                  if (secondsInput === '' || secondsInput === '0') {
                    setSecondsInput('00');
                  }
                }}
              />
            </Pressable>
          </Pressable>
        ) : (
          <Text style={styles.timerText}>{`${hours}:${minutes}:${seconds}`}</Text>
        )}
      </View>

      <View style={styles.buttonContainer}>
        {isRunning ? (
          <TouchableOpacity
            style={[styles.button, styles.pauseButton]}
            onPress={pauseTimer}
          >
            <Text style={styles.buttonText}>Pause</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.button, styles.startButton]}
            onPress={startTimer}
          >
            <Text style={styles.buttonText}>Start</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.button, styles.resetButton]}
          onPress={resetTimer}
        >
          <Text style={styles.buttonText}>Reset</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.labelContainer}>
        <Text style={styles.label}>Hours</Text>
        <Text style={styles.label}>Minutes</Text>
        <Text style={styles.label}>Seconds</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  displayContainer: {
    marginBottom: 50,
    padding: 20,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    padding: 10,
  },
  inputWrapper: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 8,
    width: 80,
    height: 70,
    marginHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d0d0d0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  input: {
    fontSize: 36,
    fontFamily: 'Poppins-Bold',
    color: '#333',
    textAlign: 'center',
    width: '100%',
    height: '100%',
    ...Platform.select({
      ios: {
        paddingVertical: 8,
      },
      android: {
        paddingVertical: 0,
        textAlignVertical: 'center',
      }
    }),
  },
  separator: {
    fontSize: 36,
    fontFamily: 'Poppins-Bold',
    color: '#333',
    marginHorizontal: 5,
  },
  timerText: {
    fontSize: 48,
    fontFamily: 'Poppins-Bold',
    color: '#333',
    letterSpacing: 2,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 10,
  },
  label: {
    width: 70,
    textAlign: 'center',
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#777',
    marginHorizontal: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    minWidth: 130,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  pauseButton: {
    backgroundColor: '#FFC107',
  },
  resetButton: {
    backgroundColor: '#F44336',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'Poppins-Medium',
  },
});

export default Timer;
