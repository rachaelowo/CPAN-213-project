import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Modal, 
  TextInput 
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { addContact, removeContact } from '../Redux/contactsSlice';

export default function ContactsScreen() {
  const dispatch = useDispatch();
  const contacts = useSelector(state => state.contacts.list);

  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const handleAddContact = () => {
    if (name.trim() === "" || phone.trim() === "") return;

    dispatch(addContact({
      id: Date.now(),
      name,
      phone
    }));

    setName("");
    setPhone("");
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Emergency Contacts</Text>

      <FlatList 
        data={contacts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.contactCard}>
            <View>
              <Text style={styles.contactName}>{item.name}</Text>
              <Text style={styles.contactPhone}>{item.phone}</Text>
            </View>

            <TouchableOpacity 
              style={styles.deleteBtn}
              onPress={() => dispatch(removeContact(item.id))}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <TouchableOpacity 
        style={styles.addBtn}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.addText}>Add Contact</Text>
      </TouchableOpacity>

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalWrapper}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>New Contact</Text>

            <TextInput 
              style={styles.input}
              placeholder="Name"
              value={name}
              onChangeText={setName}
            />

            <TextInput 
              style={styles.input}
              placeholder="Phone Number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <TouchableOpacity 
              style={styles.saveBtn}
              onPress={handleAddContact}
            >
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.cancelBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 20 },

  contactCard: {
    backgroundColor: '#e8f4fa',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  contactName: { fontSize: 20, fontWeight: 'bold' },
  contactPhone: { fontSize: 16, marginTop: 5 },

  deleteBtn: {
    backgroundColor: '#e63946',
    padding: 10,
    borderRadius: 8,
  },
  deleteText: { color: '#fff', fontWeight: 'bold' },

  addBtn: {
    backgroundColor: '#1d3557',
    padding: 18,
    borderRadius: 12,
    marginTop: 20,
  },
  addText: { color: '#fff', fontSize: 18, textAlign: 'center' },

  modalWrapper: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalBox: {
    width: '85%',
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 10,
  },

  modalTitle: { fontSize: 26, fontWeight: 'bold', marginBottom: 20 },

  input: {
    borderWidth: 1,
    borderColor: '#aaa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },

  saveBtn: {
    backgroundColor: '#457b9d',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  saveText: { color: '#fff', textAlign: 'center', fontSize: 18 },

  cancelBtn: { padding: 10 },
  cancelText: { color: '#e63946', textAlign: 'center', fontSize: 16 },
});
