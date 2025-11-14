import React, { useEffect, useState } from 'react'
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { addTransaction, deleteTransaction, fetchSummary, fetchTransactions, Transaction, updateTransaction } from '../api/data';

const Main = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState({
    pemasukan: 0,
    pengeluaran: 0,
    saldo: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  // Form states
  const [description, setDescription] = useState('');
  const [nominal, setNominal] = useState('');
  const [category, setCategory] = useState('Income');

  // Edit modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDeskripsi, setEditDeskripsi] = useState('');
  const [editNominal, setEditNominal] = useState('');
  const [editKategori, setEditKategori] = useState('pemasukan');

  console.log(transactions)
  console.log(summary)

  const getTransactions = async () => {
    try {
      const data = await fetchTransactions();
      setTransactions(data as Transaction[]);
    } catch (error) {
      Alert.alert('Error', 'Gagal mengambil data transaksi');
      console.error(error);
    }
  };

  // Fetch summary (total saldo)
  const getSummary = async () => {
    try {
      const data = await fetchSummary();
      setSummary(data);
    } catch (error) {
      Alert.alert('Error', 'Gagal mengambil summary');
      console.error(error);
    }
  };

  useEffect(() => {
    getTransactions();
    getSummary();
  }, []);

  // Refresh data
  const onRefresh = async () => {
    setRefreshing(true);
    await getTransactions();
    await getSummary();
    setRefreshing(false);
  };

  // Tambah transaksi baru
  const handleAddTransaction = async () => {
    if (!description || !nominal) {
      Alert.alert('Peringatan', 'Harap isi semua field');
      return;
    }

    try {
      const response = await addTransaction({ description, nominal, category });

      if (response.ok) {
        setDescription('');
        setNominal('');
        setCategory('Income');
        getTransactions();
        getSummary();
        Alert.alert('Sukses', 'Transaksi berhasil ditambahkan');
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal menambahkan transaksi');
      console.error(error);
    }
  };

  // Buka modal edit
  const openEditModal = (item: Transaction) => {
    setEditingId(item._id);
    setEditDeskripsi(item.description);
    setEditNominal(item.nominal.toString());
    setEditKategori(item.category);
    setModalVisible(true);
  };

  const handleUpdateTransaction = async () => {
    if (!editingId) {
      return;
    }
    try {
      const response = await updateTransaction(editingId, {
        editDeskripsi,
        editKategori,
        editNominal,
      });

      if (response.ok) {
        setModalVisible(false);
        getTransactions();
        getSummary();
        Alert.alert('Sukses', 'Transaksi berhasil diupdate');
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal mengupdate transaksi');
      console.error(error);
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
    }).format(amount);
  };

  const handleDeleteTransaction = (id: string) => {
    Alert.alert('Konfirmasi', 'Yakin ingin menghapus transaksi ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await deleteTransaction(id)

            if (response.ok) {
              getTransactions();
              getSummary();
              Alert.alert('Sukses', 'Transaksi berhasil dihapus');
            }
          } catch (error) {
            Alert.alert('Error', 'Gagal menghapus transaksi');
            console.error(error);
          }
        },
      },
    ]);
  };

  // Render item transaksi
  const renderTransaction = ({ item }: { item: Transaction }) => (
    <View style={styles.transactionItem}>
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionDesc}>{item.description}</Text>
        <Text
          style={[
            styles.transactionAmount,
            item.category === 'Income' ? styles.income : styles.expense,
          ]}
        >
          {item.category === 'Income' ? '+' : '-'}{' '}
          {formatCurrency(item.nominal)}
        </Text>
        <Text style={styles.transactionDate}>
          {new Date(item.date).toLocaleDateString('id-ID')}
        </Text>
      </View>
      <View style={styles.transactionActions}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => openEditModal(item)}
        >
          <Text style={styles.btnText}>✏️ Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleDeleteTransaction(item._id)}
        >
          <Text style={styles.btnText}>🗑️ Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  return (
    <View style={styles.container}>
      {/* Header dengan Total Saldo */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>💰 Catatan Keuangan</Text>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Saldo</Text>
          <Text
            style={[
              styles.summaryAmount,
              summary.saldo >= 0 ? styles.positive : styles.negative,
            ]}
          >
            {formatCurrency(summary.saldo)}
          </Text>
          <View style={styles.summaryDetail}>
            <View>
              <Text style={styles.detailLabel}>Pemasukan</Text>
              <Text style={[styles.detailAmount, styles.income]}>
                {formatCurrency(summary.pemasukan)}
              </Text>
            </View>
            <View>
              <Text style={styles.detailLabel}>Pengeluaran</Text>
              <Text style={[styles.detailAmount, styles.expense]}>
                {formatCurrency(summary.pengeluaran)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      

      {/* List Transaksi */}
      <View style={styles.listContainer}>
        <FlatList<Transaction>
          data={transactions}
          renderItem={renderTransaction}
          keyExtractor={item => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>Belum ada transaksi</Text>
          }
          showsVerticalScrollIndicator= {false}
          ListHeaderComponent={
            <>
      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>➕ Tambah Transaksi</Text>

        <TextInput
          style={styles.input}
          placeholder="Deskripsi"
          value={description}
          onChangeText={setDescription}
        />

        <TextInput
          style={styles.input}
          placeholder="Nominal"
          keyboardType="numeric"
          value={nominal}
          onChangeText={setNominal}
        />

        <View style={styles.categoryContainer}>
          <TouchableOpacity
            style={[
              styles.categoryBtn,
              category === 'Income' && styles.categoryBtnActive,
            ]}
            onPress={() => setCategory('Income')}
          >
            <Text
              style={[
                styles.categoryText,
                category === 'Income' && styles.categoryTextActive,
              ]}
            >
              Pemasukan
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryBtn,
              category === 'Expense' && styles.categoryBtnActive,
            ]}
            onPress={() => setCategory('Expense')}
          >
            <Text
              style={[
                styles.categoryText,
                category === 'Expense' && styles.categoryTextActive,
              ]}
            >
              Pengeluaran
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={handleAddTransaction}>
          <Text style={styles.addBtnText}>Tambah Transaksi</Text>
        </TouchableOpacity>
      </View>
              <Text style={styles.listTitle}>📋 Riwayat Transaksi</Text></>}
          contentContainerStyle={{ flexGrow: 1 }}
        />
      </View>

      {/* Modal Edit */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>✏️ Edit Transaksi</Text>

              <TextInput
                style={styles.input}
                placeholder="Deskripsi"
                value={editDeskripsi}
                onChangeText={setEditDeskripsi}
              />

              <TextInput
                style={styles.input}
                placeholder="Nominal"
                keyboardType="numeric"
                value={editNominal}
                onChangeText={setEditNominal}
              />

              <View style={styles.categoryContainer}>
                <TouchableOpacity
                  style={[
                    styles.categoryBtn,
                    editKategori === 'Include' && styles.categoryBtnActive,
                  ]}
                  onPress={() => setEditKategori('Include')}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      editKategori === 'Include' && styles.categoryTextActive,
                    ]}
                  >
                    Pemasukan
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.categoryBtn,
                    editKategori === 'Expanse' && styles.categoryBtnActive,
                  ]}
                  onPress={() => setEditKategori('Expanse')}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      editKategori === 'Expanse' && styles.categoryTextActive,
                    ]}
                  >
                    Pengeluaran
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.addBtn}
                onPress={handleUpdateTransaction}
              >
                <Text style={styles.addBtnText}>Update Transaksi</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Batal</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#6366f1',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  summaryAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  positive: {
    color: '#10b981',
  },
  negative: {
    color: '#ef4444',
  },
  summaryDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  detailAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  income: {
    color: '#10b981',
  },
  expense: {
    color: '#ef4444',
  },
  formContainer: {
    backgroundColor: '#fff',
    padding: 20,
    marginVertical: 15,
    borderRadius: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  categoryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  categoryBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginHorizontal: 5,
    alignItems: 'center',
  },
  categoryBtnActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  categoryText: {
    color: '#666',
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#fff',
  },
  addBtn: {
    backgroundColor: '#6366f1',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  addBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  listContainer: {
    flex: 1,
    padding: 15,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  transactionItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  transactionInfo: {
    marginBottom: 10,
  },
  transactionDesc: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  transactionDate: {
    fontSize: 12,
    color: '#999',
  },
  transactionActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  editBtn: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
  },
  deleteBtn: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  btnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
    fontSize: 14,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  cancelBtn: {
    backgroundColor: '#6b7280',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default Main