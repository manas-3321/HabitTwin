import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { COLORS } from '../context/ThemeContext';

export default function FinancialQuickEntryModal({ visible, onClose, onSave }) {
  const [food, setFood] = useState('150');
  const [entertainment, setEntertainment] = useState('0');
  const [study, setStudy] = useState('0');
  const [shopping, setShopping] = useState('0');
  const [misc, setMisc] = useState('25');
  const [allowance, setAllowance] = useState('15000');

  const handleSave = () => {
    onSave({
      spending_food: Math.max(0, Number(food) || 0),
      spending_entertainment: Math.max(0, Number(entertainment) || 0),
      spending_study: Math.max(0, Number(study) || 0),
      spending_shopping: Math.max(0, Number(shopping) || 0),
      spending_misc: Math.max(0, Number(misc) || 0),
      monthly_allowance: Math.max(0, Number(allowance) || 15000),
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>💰 Log Daily Spending</Text>
          <Text style={styles.subtitle}>
            Manual financial tracking stays strictly separated from automated phone sensors.
          </Text>

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Food & Dining (₹)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={food}
                onChangeText={setFood}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Study Supplies (₹)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={study}
                onChangeText={setStudy}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Entertainment (₹)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={entertainment}
                onChangeText={setEntertainment}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Shopping (₹)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={shopping}
                onChangeText={setShopping}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Misc Spend (₹)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={misc}
                onChangeText={setMisc}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Monthly Allowance (₹)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={allowance}
                onChangeText={setAllowance}
              />
            </View>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveText}>Save Entry</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  col: {
    flex: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  input: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: COLORS.text,
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  cancelText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  saveText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
