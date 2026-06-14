import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import api from "../services/api";
import Perfil from "./perfil";

export default function App() {
  const [pets, setPets] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [telaAtual, setTelaAtual] = useState("cadastro");

  const [cadNome, setCadNome] = useState("");
  const [cadRaca, setCadRaca] = useState("");
  const [cadTutor, setCadTutor] = useState("");
  const [cadCotutores, setCadCotutores] = useState("");
  const [cadFoto, setCadFoto] = useState(null);

  const carregarPets = async () => {
    try {
      const response = await api.get("/pets");
      setPets(response.data);
    } catch (error) {
      console.error("Erro ao buscar pets:", error.message);
      Alert.alert("Erro", "Não foi possível carregar os pets do servidor.");
    }
  };

  useEffect(() => {
    carregarPets();
  }, []);

  const selectedPet = pets.find((p) => p.id === selectedId);

  const atualizarPet = async (id, dadosFormulario) => {
    let urlFinalFoto = dadosFormulario.foto;

    const isNewPhoto = urlFinalFoto && (urlFinalFoto.startsWith("file://") || urlFinalFoto.startsWith("data:") || urlFinalFoto.startsWith("blob:"));

    if (isNewPhoto) {
      try {
        const formData = new FormData();
        if (Platform.OS === "web") {
          const res = await fetch(urlFinalFoto);
          const blob = await res.blob();
          formData.append("file", blob, "foto.jpg");
        } else {
          const filename = urlFinalFoto.split("/").pop();
          const match = /\.(\w+)$/.exec(filename || "");
          const type = match ? `image/${match[1]}` : `image/jpeg`;
          formData.append("file", {
            uri: urlFinalFoto,
            name: filename || "foto.jpg",
            type,
          } as any);
        }

        const uploadRes = await api.post("/upload", formData);
        urlFinalFoto = uploadRes.data.url;
      } catch (error) {
        Alert.alert("Erro no Upload", "Não foi possível enviar a nova foto.");
        return;
      }
    }

    const listaCotutores = dadosFormulario.cotutores
      ? String(dadosFormulario.cotutores)
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item.length > 0)
      : [];

    const dadosParaOBackend = {
      nome: dadosFormulario.nome,
      raca: dadosFormulario.raca,
      fotoUrl: urlFinalFoto,
      criadorId: dadosFormulario.tutor,
      coTutoresIds: listaCotutores,
    };

    try {
      const response = await api.put(`/pets/${id}`, dadosParaOBackend);

      setPets((prev) => prev.map((p) => (p.id === id ? response.data : p)));
    } catch (error) {
      console.error("Erro ao atualizar:", error.message);
      Alert.alert("Erro", "Não foi possível atualizar o pet.");
    }
  };

  const excluirPet = async (id) => {
    try {
      await api.delete(`/pets/${id}`);

      setPets((prev) => prev.filter((p) => p.id !== id));
      setSelectedId(null);
      setTelaAtual("passeio");
    } catch (error) {
      console.error("Erro ao excluir:", error.message);
      Alert.alert("Erro", "Não foi possível excluir o pet.");
    }
  };

  const abrirGaleriaCadastro = async () => {
    if (Platform.OS !== "web") {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Aviso", "Precisamos de permissão para acessar a galeria.");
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
    if (status !== "granted") {
      Alert.alert("Aviso", "Precisamos de permissão para usar a câmera.");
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
    if (Platform.OS === "web") {
      abrirGaleriaCadastro();
    } else {
      Alert.alert("Foto do Pet", "De onde você quer pegar a foto?", [
        { text: "Tirar Foto", onPress: abrirCameraCadastro },
        { text: "Escolher da Galeria", onPress: abrirGaleriaCadastro },
        { text: "Cancelar", style: "cancel" },
      ]);
    }
  };

  const getFotoSource = (foto) => {
    if (foto && typeof foto === "string") {
      if (foto.startsWith("file://") || foto.startsWith("http") || foto.startsWith("data:") || foto.startsWith("blob:")) {
        return { uri: foto };
      }
      return { uri: api.defaults.baseURL + foto };
    }
    if (foto) return foto;
    return require("../assets/images/icon-vazio.png");
  };

  const salvarCadastro = async () => {
    if (!cadNome.trim()) {
      Alert.alert("Erro", "O nome do pet é obrigatório!");
      return;
    }

    let urlFinalFoto = null;
    const isNewPhoto = cadFoto && (cadFoto.startsWith("file://") || cadFoto.startsWith("data:") || cadFoto.startsWith("blob:"));
    if (isNewPhoto) {
      try {
        const formData = new FormData();
        if (Platform.OS === "web") {
          const res = await fetch(cadFoto);
          const blob = await res.blob();
          formData.append("file", blob, "foto.jpg");
        } else {
          const filename = cadFoto.split("/").pop();
          const match = /\.(\w+)$/.exec(filename || "");
          const type = match ? `image/${match[1]}` : `image/jpeg`;
          formData.append("file", {
            uri: cadFoto,
            name: filename || "foto.jpg",
            type,
          } as any);
        }

        const uploadRes = await api.post("/upload", formData);
        urlFinalFoto = uploadRes.data.url;
      } catch (error) {
        Alert.alert("Erro no Upload", "Não foi possível enviar a foto.");
        return;
      }
    }

    const listaCotutores = cadCotutores
      ? cadCotutores
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item.length > 0)
      : [];

    const novoPet = {
      nome: cadNome,
      raca: cadRaca,
      fotoUrl: urlFinalFoto,
      criadorId: cadTutor,
      coTutoresIds: listaCotutores,
    };

    try {
      const response = await api.post("/pets", novoPet);

      const petSalvo = response.data;

      setPets([...pets, petSalvo]);
      setSelectedId(petSalvo.id);

      setCadNome("");
      setCadRaca("");
      setCadTutor("");
      setCadCotutores("");
      setCadFoto(null);

      setTelaAtual("passeio");
    } catch (error) {
      console.error("Erro ao salvar:", error.message);
      if (error.response) {
        Alert.alert(
          "Erro do Servidor",
          `Status ${error.response.status}: ${JSON.stringify(error.response.data)}`
        );
      } else if (error.request) {
        Alert.alert(
          "Erro de Rede",
          "Não foi possível conectar ao servidor. Verifique se o backend está rodando e se o IP está correto."
        );
      } else {
        Alert.alert("Erro", "Falha ao cadastrar o pet no servidor.");
      }
    }
  };

  if (telaAtual === "perfil") {
    return (
      <Perfil
        pet={selectedPet}
        aoVoltar={() => setTelaAtual("passeio")}
        aoSalvar={(dadosAtualizados) =>
          atualizarPet(selectedPet.id, dadosAtualizados)
        }
        aoExcluir={() => excluirPet(selectedPet.id)}
      />
    );
  }

  if (telaAtual === "cadastro") {
    return (
      <SafeAreaProvider>
        <View style={styles.pagina}>
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.headerGeralCadastro}>
              <Text style={styles.tituloApp}>NOVO PET</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollCadastro}>
              <View style={styles.fotoContainerCadastro}>
                <TouchableOpacity
                  onPress={handleEscolherFotoCadastro}
                  style={styles.btnAddFotoElegante}
                >
                  {cadFoto ? (
                    <Image
                      source={getFotoSource(cadFoto)}
                      style={styles.fotoPetCadastro}
                    />
                  ) : (
                    <View style={styles.placeholderFoto}>
                      <Text style={styles.iconCamera}>📷</Text>
                    </View>
                  )}
                  <View style={styles.chipAdicionarFoto}>
                    <Text style={styles.txtAddFotoElegante}>+ ADICIONAR FOTO</Text>
                  </View>
                </TouchableOpacity>
              </View>

              <View style={styles.formArea}>
                <TextInput
                  style={[styles.inputCadastroSoft, styles.sombraSoft]}
                  placeholder="Nome"
                  placeholderTextColor="#999"
                  value={cadNome}
                  onChangeText={setCadNome}
                />
                <TextInput
                  style={[styles.inputCadastroSoft, styles.sombraSoft]}
                  placeholder="Raça"
                  placeholderTextColor="#999"
                  value={cadRaca}
                  onChangeText={setCadRaca}
                />
                <TextInput
                  style={[styles.inputCadastroSoft, styles.sombraSoft]}
                  placeholder="Tutor (nome do responsável)"
                  placeholderTextColor="#999"
                  value={cadTutor}
                  onChangeText={setCadTutor}
                />
                <TextInput
                  style={[styles.inputCadastroSoft, styles.sombraSoft]}
                  placeholder="Cotutores (separados por vírgula)"
                  placeholderTextColor="#999"
                  value={cadCotutores}
                  onChangeText={setCadCotutores}
                />
              </View>
            </ScrollView>

            <View style={styles.rodapeCadastro}>
              <TouchableOpacity
                style={[styles.btnAcaoGeral, styles.sombraCard]}
                onPress={salvarCadastro}
              >
                <Text style={styles.txtBtnIniciar}>SALVAR E IR PARA PASSEIO</Text>
              </TouchableOpacity>
              {pets.length > 0 && (
                <TouchableOpacity
                  style={styles.btnAcaoGeralSecundario}
                  onPress={() => setTelaAtual("passeio")}
                >
                  <Text style={styles.txtBtnSecundario}>CANCELAR</Text>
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
        <View style={styles.headerGeral}>
          <Text style={styles.tituloApp}>Perfil Pet</Text>
        </View>

        <View style={styles.corpo}>
          {selectedPet ? (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{flexGrow: 1}}>
              <View style={styles.fotoContainerPasseio}>
                <Image
                  source={getFotoSource(selectedPet ? selectedPet.fotoUrl : null)}
                  style={styles.fotoPetFull}
                  resizeMode="cover"
                />
              </View>

              <View style={[styles.cardDetalhes, styles.sombraCard]}>
                <View style={styles.linhaTituloCard}>
                  <Text style={styles.nomePetCard}>{selectedPet ? selectedPet.nome : ""}</Text>
                  <TouchableOpacity onPress={() => setTelaAtual("perfil")}>
                    <Text style={styles.txtVerPerfil}>EDITAR</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.rowChips}>
                  <View style={styles.chipPastel}>
                    <Text style={styles.txtChipPastel}>{selectedPet ? selectedPet.raca : ""}</Text>
                  </View>
                  <View style={styles.chipPastel}>
                    <Text style={styles.txtChipPastel}>Tutor: {selectedPet ? selectedPet.criadorId : ""}</Text>
                  </View>
                </View>

                {selectedPet &&
                  selectedPet.coTutoresIds &&
                  selectedPet.coTutoresIds.length > 0 && (
                    <View style={styles.areaCotutores}>
                      <Text style={styles.labelCotutores}>Cotutores</Text>
                      <View style={styles.rowPills}>
                        {selectedPet.coTutoresIds.map((c, i) => (
                          <View key={i} style={styles.outlinePill}>
                            <Text style={styles.txtOutlinePill}>{c}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
              </View>
            </ScrollView>
          ) : (
            <View style={styles.vazioContainer}>
              <Text style={styles.txtVazio}>
                {pets.length > 0 ? "Selecione um pet abaixo." : "Nenhum pet cadastrado."}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.rodapePasseioContainer}>
          <View style={styles.headerListaPets}>
            <Text style={styles.labelSeusPets}>Seus Pets</Text>
            <TouchableOpacity onPress={() => setTelaAtual("cadastro")}>
              <Text style={styles.txtNovoPetLista}>+ Novo Pet</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.linhaSelecaoInferior}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollSelecaoInferior}>
              {pets.map((pet) => (
                <TouchableOpacity
                  key={pet.id}
                  style={[
                    styles.chipInferior,
                    styles.sombraSoft,
                    selectedId === pet.id && styles.chipInferiorAtivo,
                  ]}
                  onPress={() => setSelectedId(selectedId === pet.id ? null : pet.id)}
                >
                  <Text style={selectedId === pet.id ? styles.txtBranco : styles.txtPreto}>
                    {pet.nome}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {selectedId && (
            <TouchableOpacity
              style={[styles.btnAcaoGeral, styles.sombraCard]}
              onPress={() => Alert.alert("Passeio Iniciado!")}
            >
              <Text style={styles.txtBtnIniciar}>INICIAR O PASSEIO</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: "#F7F8FA" },
  safeArea: { flex: 1 },
  headerGeral: { marginTop: 50, paddingHorizontal: 20, marginBottom: 10 },
  headerGeralCadastro: { marginTop: 50, paddingHorizontal: 20, marginBottom: 20 },
  tituloApp: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1A1A1A",
    fontFamily: Platform.OS === "ios" ? "Arial Rounded MT Bold" : "sans-serif-medium",
  },
  
  corpo: { flex: 1 },
  fotoContainerPasseio: { width: "100%", height: 350 },
  fotoPetFull: { width: "100%", height: "100%" },
  
  cardDetalhes: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -40,
    padding: 25,
    paddingBottom: 40,
  },
  linhaTituloCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  nomePetCard: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1A1A1A",
    fontFamily: Platform.OS === "ios" ? "Arial Rounded MT Bold" : "sans-serif-medium",
  },
  txtVerPerfil: {
    color: "#FFB300",
    fontSize: 14,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  
  rowChips: { flexDirection: "row", flexWrap: "wrap", marginBottom: 20 },
  chipPastel: {
    backgroundColor: "#FFF9E6",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    marginRight: 10,
    marginBottom: 10,
  },
  txtChipPastel: { color: "#FFB300", fontWeight: "bold", fontSize: 14 },
  
  areaCotutores: { marginTop: 5 },
  labelCotutores: { fontSize: 14, color: "#666666", fontWeight: "bold", marginBottom: 10 },
  rowPills: { flexDirection: "row", flexWrap: "wrap" },
  outlinePill: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#FFB300",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  txtOutlinePill: { color: "#FFB300", fontWeight: "bold", fontSize: 13 },
  
  vazioContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  txtVazio: { fontSize: 18, color: "#666", fontWeight: "bold" },
  
  rodapePasseioContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    paddingBottom: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 10,
  },
  headerListaPets: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  labelSeusPets: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1A1A1A",
  },
  txtNovoPetLista: {
    color: "#FFB300",
    fontWeight: "bold",
    fontSize: 14,
  },
  linhaSelecaoInferior: { marginBottom: 20 },
  scrollSelecaoInferior: { paddingRight: 20 },
  chipInferior: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#EEE",
  },
  chipInferiorAtivo: { backgroundColor: "#1A1A1A", borderColor: "#1A1A1A" },
  txtBranco: { color: "#fff", fontWeight: "bold" },
  txtPreto: { color: "#1A1A1A", fontWeight: "bold" },

  sombraCard: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  sombraSoft: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },

  btnAcaoGeral: {
    backgroundColor: "#1A1A1A",
    paddingVertical: 18,
    borderRadius: 100,
    alignItems: "center",
    width: "100%",
  },
  txtBtnIniciar: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  btnAcaoGeralSecundario: {
    backgroundColor: "#EAEAEA",
    paddingVertical: 18,
    borderRadius: 100,
    alignItems: "center",
    width: "100%",
    marginTop: 15,
  },
  txtBtnSecundario: { color: "#1A1A1A", fontSize: 16, fontWeight: "bold" },

  scrollCadastro: { paddingHorizontal: 20, paddingBottom: 20 },
  fotoContainerCadastro: { alignItems: "center", marginBottom: 30, marginTop: 10 },
  btnAddFotoElegante: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderFoto: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#EAEAEA",
    alignItems: "center",
    justifyContent: "center",
  },
  fotoPetCadastro: {
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  iconCamera: { fontSize: 40 },
  chipAdicionarFoto: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: -15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  txtAddFotoElegante: { color: "#1A1A1A", fontSize: 12, fontWeight: "bold" },
  
  formArea: { width: "100%", marginBottom: 20 },
  inputCadastroSoft: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    fontSize: 16,
    marginBottom: 15,
    color: "#1A1A1A",
  },
  rodapeCadastro: { paddingHorizontal: 20, paddingBottom: 30 },
});
