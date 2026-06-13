import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, TextInput, Alert, Platform } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import Perfil from './perfil';

export default function App() {
  const [pets, setPets] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  
  const [telaAtual, setTelaAtual] = useState('cadastro');

  const [cadNome, setCadNome] = useState('');
  const [cadIdade, setCadIdade] = useState('');
  const [cadRaca, setCadRaca] = useState('');
  const [cadTutor, setCadTutor] = useState('');
  const [cadCotutores, setCadCotutores] = useState('');
  const [cadNascimento, setCadNascimento] = useState('');
  const [cadFoto, setCadFoto] = useState(null);

  const selectedPet = pets.find(p => p.id === selectedId);

  const atualizarPet = (id, dadosAtualizados) => {
    setPets(prev => prev.map(p => p.id === id ? { ...p, ...dadosAtualizados } : p));
  };

  const excluirPet = (id) => {
    setPets(prev => prev.filter(p => p.id !== id));
    setSelectedId(null); // Limpa seleção atual
    setTelaAtual('passeio'); // Retorna à listagem
  };

  const abrirGaleriaCadastro = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Aviso', 'Precisamos de permissão para acessar a galeria.');
        return;
      }
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setCadFoto(result.assets[0].uri);
    }
  };

  const abrirCameraCadastro = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Aviso', 'Precisamos de permissão para usar a câmera.');
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setCadFoto(result.assets[0].uri);
    }
  };

  const handleEscolherFotoCadastro = async () => {
    if (Platform.OS === 'web') {
      abrirGaleriaCadastro();
    } else {
      Alert.alert(
        "Foto do Pet",
        "De onde você quer pegar a foto?",
        [
          { text: "Tirar Foto", onPress: abrirCameraCadastro },
          { text: "Escolher da Galeria", onPress: abrirGaleriaCadastro },
          { text: "Cancelar", style: "cancel" }
        ]
      );
    }
  };

  const getFotoSource = (foto) => {
    if (foto && typeof foto === 'string') return { uri: foto };
    if (foto) return foto;
    return require('../assets/images/icon-vazio.png');
  };

  const salvarCadastro = () => {
    if(!cadNome.trim()) {
      if(Platform.OS === 'web') {
        window.alert("O nome do pet é obrigatório!");
      } else {
        Alert.alert("Erro", "O nome do pet é obrigatório!");
      }
      return;
    }

    const novoPet = {
      id: Date.now().toString(),
      nome: cadNome,
      idade: cadIdade,
      raca: cadRaca,
      tutor: cadTutor,
      cotutores: cadCotutores,
      nascimento: cadNascimento,
      foto: cadFoto
    };

    setPets([...pets, novoPet]);
    setSelectedId(novoPet.id);
    
    setCadNome(''); setCadIdade(''); setCadRaca(''); setCadTutor(''); 
    setCadCotutores(''); setCadNascimento(''); setCadFoto(null);
    
    setTelaAtual('passeio');
  };

  if (telaAtual === 'perfil') {
    return (
      <Perfil 
        pet={selectedPet} 
        aoVoltar={() => setTelaAtual('passeio')} 
        aoSalvar={(dadosAtualizados) => atualizarPet(selectedPet.id, dadosAtualizados)}
        aoExcluir={() => excluirPet(selectedPet.id)}
      />
    );
  }

  if (telaAtual === 'cadastro') {
    return (
      <SafeAreaProvider>
        <View style={styles.pagina}>
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
              <Text style={styles.titulo}>CADASTRAR NOVO PET</Text>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.fotoContainerCadastro}>
                <TouchableOpacity onPress={handleEscolherFotoCadastro} style={styles.btnAddFoto}>
                  <Image source={getFotoSource(cadFoto)} style={[styles.fotoPetGrande, styles.sombra]} />
                  <Text style={styles.txtAddFoto}>+ ADICIONAR FOTO</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.formArea}>
                <TextInput style={[styles.inputCadastro, styles.sombra]} placeholder="Nome" value={cadNome} onChangeText={setCadNome} />
                <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                  <TextInput style={[styles.inputCadastro, styles.sombra, {width: '48%'}]} placeholder="Idade" value={cadIdade} onChangeText={setCadIdade} keyboardType="numeric" />
                  <TextInput style={[styles.inputCadastro, styles.sombra, {width: '48%'}]} placeholder="Raça" value={cadRaca} onChangeText={setCadRaca} />
                </View>
                <TextInput style={[styles.inputCadastro, styles.sombra]} placeholder="Tutor" value={cadTutor} onChangeText={setCadTutor} />
                <TextInput style={[styles.inputCadastro, styles.sombra]} placeholder="Cotutores" value={cadCotutores} onChangeText={setCadCotutores} />
                <TextInput style={[styles.inputCadastro, styles.sombra]} placeholder="Nascimento (ex: 18/11/2020)" value={cadNascimento} onChangeText={setCadNascimento} />
              </View>
            </ScrollView>

            <View style={styles.rodape}>
              <TouchableOpacity style={[styles.btnAcaoGeral, styles.sombra]} onPress={salvarCadastro}>
                <Text style={styles.txtBtnIniciar}>SALVAR E IR PARA PASSEIO</Text>
              </TouchableOpacity>
              {pets.length > 0 && (
                <TouchableOpacity style={styles.btnCancelarCadastro} onPress={() => setTelaAtual('passeio')}>
                  <Text style={styles.txtCancelar}>CANCELAR</Text>
                </TouchableOpacity>
              )}
            </View>
          </SafeAreaView>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <View style={styles.pagina}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <Image source={require('../assets/images/icon-pequeno.png')} style={styles.iconPequeno} />
            <Text style={styles.titulo}>PASSEIO</Text>
          </View>

          <View style={styles.linhaSelecao}>
            <Text style={styles.labelPet}>PETS:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {pets.map((pet) => (
                <TouchableOpacity 
                  key={pet.id} 
                  style={[styles.chip, styles.sombra, selectedId === pet.id && styles.chipAtivo]}
                  onPress={() => setSelectedId(selectedId === pet.id ? null : pet.id)}
                >
                  <Text style={selectedId === pet.id ? styles.txtBranco : styles.txtPreto}>{pet.nome}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity 
                style={[styles.chip, styles.chipNovo]}
                onPress={() => setTelaAtual('cadastro')}
              >
                <Text style={styles.txtPreto}>+ NOVO PET</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          <View style={styles.corpo}>
            {selectedPet ? (
              <ScrollView contentContainerStyle={styles.scrollInfo} showsVerticalScrollIndicator={false}>
                <View style={styles.fotoContainerPasseio}>
                  <Image source={getFotoSource(selectedPet.foto)} style={[styles.fotoPetGrande, styles.sombra, {borderColor: '#2C2C2C'}]} />
                  <TouchableOpacity onPress={() => setTelaAtual('perfil')}>
                    <Text style={styles.txtVerPerfil}>VER/EDITAR PERFIL</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.informacoesAbaixo}>
                  <Text style={styles.campo}><Text style={styles.labelBold}>NOME: </Text>{selectedPet.nome}</Text>
                  <Text style={styles.campo}><Text style={styles.labelBold}>RAÇA: </Text>{selectedPet.raca}</Text>
                  <Text style={styles.campo}><Text style={styles.labelBold}>TUTOR: </Text>{selectedPet.tutor}</Text>
                </View>
              </ScrollView>
            ) : (
              <View style={styles.vazioContainer}>
                {pets.length > 0 ? (
                  <Text style={{fontSize: 18, color: '#1A1A1A', marginTop: 50, fontWeight: 'bold'}}>Selecione um pet acima.</Text>
                ) : (
                  <Text style={{fontSize: 18, color: '#1A1A1A', marginTop: 50, fontWeight: 'bold'}}>Nenhum pet cadastrado.</Text>
                )}
              </View>
            )}
          </View>

          {selectedId && (
            <TouchableOpacity style={[styles.btnAcaoGeral, styles.sombra, { marginBottom: 20 }]} onPress={() => Alert.alert('Passeio Iniciado!')}>
              <Text style={styles.txtBtnIniciar}>INICIAR O PASSEIO</Text>
            </TouchableOpacity>
          )}
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: '#CD8D00' },
  safeArea: { flex: 1, paddingHorizontal: 20, justifyContent: 'space-between' },
  header: { marginTop: '8%', flexDirection: 'row', alignItems: 'flex-end' },
  iconPequeno: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  titulo: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    textTransform: 'uppercase',
    color: '#1A1A1A',
    fontFamily: Platform.OS === 'ios' ? 'Arial Rounded MT Bold' : 'sans-serif-medium' 
  },
  linhaSelecao: { flexDirection: 'row', alignItems: 'center', marginTop: 15 },
  labelPet: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginRight: 10,
    fontFamily: Platform.OS === 'ios' ? 'Arial Rounded MT Bold' : 'sans-serif-medium' 
  },
  sombra: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  chip: { paddingHorizontal: 15, paddingVertical: 8, backgroundColor: '#fff', borderRadius: 20, marginRight: 10, borderWidth: 1, borderColor: '#ddd' },
  chipAtivo: { backgroundColor: '#2C2C2C', borderColor: '#2C2C2C' },
  chipNovo: { borderStyle: 'dashed', borderColor: '#2C2C2C', borderWidth: 1.5, backgroundColor: 'transparent' },
  txtBranco: { color: '#fff', fontWeight: 'bold' },
  txtPreto: { color: '#1A1A1A', fontWeight: 'bold' },
  corpo: { flex: 1, paddingVertical: 10 },
  fotoContainerPasseio: { alignSelf: 'flex-end', alignItems: 'center' },
  fotoPetGrande: { width: 200, height: 200, borderRadius: 100, backgroundColor: '#fff', borderWidth: 2, borderColor: '#2C2C2C' },
  txtVerPerfil: { color: '#004080', fontSize: 16, marginTop: 10, fontWeight: 'bold' },
  informacoesAbaixo: { width: '100%', marginTop: 10 },
  campo: { fontSize: 24, marginBottom: 10, color: '#1A1A1A' },
  labelBold: { fontWeight: 'bold', fontSize: 24 },
  vazioContainer: { alignItems: 'center' },
  btnAcaoGeral: { backgroundColor: '#2C2C2C', padding: 20, borderRadius: 35, alignItems: 'center' },
  txtBtnIniciar: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  rodape: { paddingBottom: 20 },
  fotoContainerCadastro: { alignItems: 'center', marginVertical: 20 },
  btnAddFoto: { alignItems: 'center' },
  txtAddFoto: { color: '#2C2C2C', fontSize: 16, fontWeight: 'bold', marginTop: 10 },
  formArea: { width: '100%', marginBottom: 20 },
  inputCadastro: { 
    backgroundColor: '#fff', 
    borderRadius: 15, 
    padding: 15, 
    fontSize: 16, 
    marginBottom: 15, 
    borderWidth: 1, 
    borderColor: '#ccc',
    fontStyle: 'italic' 
  },
  btnCancelarCadastro: { alignItems: 'center', marginTop: 15 },
  txtCancelar: { color: '#8A0000', fontWeight: 'bold', fontSize: 16 }
});