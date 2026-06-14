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
            <View style={styles.header}>
              <Text style={styles.titulo}>CADASTRAR NOVO PET</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.fotoContainerCadastro}>
                <TouchableOpacity
                  onPress={handleEscolherFotoCadastro}
                  style={styles.btnAddFoto}
                >
                  <Image
                    source={getFotoSource(cadFoto)}
                    style={[
                      styles.fotoPetGrande,
                      styles.sombra,
                      { borderColor: "#2C2C2C" },
                    ]}
                  />
                  <Text style={styles.txtAddFoto}>+ ADICIONAR FOTO</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.formArea}>
                <TextInput
                  style={[styles.inputCadastro, styles.sombra]}
                  placeholder="Nome"
                  placeholderTextColor="#999"
                  value={cadNome}
                  onChangeText={setCadNome}
                />
                <TextInput
                  style={[styles.inputCadastro, styles.sombra]}
                  placeholder="Raça"
                  placeholderTextColor="#999"
                  value={cadRaca}
                  onChangeText={setCadRaca}
                />
                <TextInput
                  style={[styles.inputCadastro, styles.sombra]}
                  placeholder="Tutor (nome do responsável)"
                  placeholderTextColor="#999"
                  value={cadTutor}
                  onChangeText={setCadTutor}
                />
                <TextInput
                  style={[styles.inputCadastro, styles.sombra]}
                  placeholder="Cotutores (separados por vírgula)"
                  placeholderTextColor="#999"
                  value={cadCotutores}
                  onChangeText={setCadCotutores}
                />
              </View>
            </ScrollView>

            <View style={styles.rodape}>
              <TouchableOpacity
                style={[styles.btnAcaoGeral, styles.sombra]}
                onPress={salvarCadastro}
              >
                <Text style={styles.txtBtnIniciar}>
                  SALVAR E IR PARA PASSEIO
                </Text>
              </TouchableOpacity>
              {pets.length > 0 && (
                <TouchableOpacity
                  style={styles.btnCancelarCadastro}
                  onPress={() => setTelaAtual("passeio")}
                >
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
            <Image
              source={require("../assets/images/icon-pequeno.png")}
              style={styles.iconPequeno}
            />
            <Text style={styles.titulo}>PASSEIO</Text>
          </View>

          <View style={styles.linhaSelecao}>
            <Text style={styles.labelPet}>PETS:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {pets.map((pet) => (
                <TouchableOpacity
                  key={pet.id}
                  style={[
                    styles.chip,
                    styles.sombra,
                    selectedId === pet.id && styles.chipAtivo,
                  ]}
                  onPress={() =>
                    setSelectedId(selectedId === pet.id ? null : pet.id)
                  }
                >
                  <Text
                    style={
                      selectedId === pet.id ? styles.txtBranco : styles.txtPreto
                    }
                  >
                    {pet.nome}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={[styles.chip, styles.chipNovo]}
                onPress={() => setTelaAtual("cadastro")}
              >
                <Text style={styles.txtPreto}>+ NOVO PET</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          <View style={styles.corpo}>
            {selectedPet ? (
              <ScrollView
                contentContainerStyle={styles.scrollInfo}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.fotoContainerPasseio}>
                  <Image
                    source={getFotoSource(
                      selectedPet ? selectedPet.fotoUrl : null
                    )}
                    style={[
                      styles.fotoPetGrande,
                      styles.sombra,
                      { borderColor: "#2C2C2C" },
                    ]}
                  />
                  <TouchableOpacity onPress={() => setTelaAtual("perfil")}>
                    <Text style={styles.txtVerPerfil}>VER/EDITAR PERFIL</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.informacoesAbaixo}>
                  <Text style={styles.campo}>
                    <Text style={styles.labelBold}>NOME: </Text>
                    {selectedPet ? selectedPet.nome : ""}
                  </Text>
                  <Text style={styles.campo}>
                    <Text style={styles.labelBold}>RAÇA: </Text>
                    {selectedPet ? selectedPet.raca : ""}
                  </Text>
                  <Text style={styles.campo}>
                    <Text style={styles.labelBold}>TUTOR: </Text>
                    {selectedPet ? selectedPet.criadorId : ""}
                  </Text>
                  {selectedPet &&
                    selectedPet.coTutoresIds &&
                    selectedPet.coTutoresIds.length > 0 && (
                      <Text style={styles.campo}>
                        <Text style={styles.labelBold}>COTUTORES: </Text>
                        {selectedPet.coTutoresIds.join(", ")}
                      </Text>
                    )}
                </View>
              </ScrollView>
            ) : (
              <View style={styles.vazioContainer}>
                {pets.length > 0 ? (
                  <Text
                    style={{
                      fontSize: 18,
                      color: "#1A1A1A",
                      marginTop: 50,
                      fontWeight: "bold",
                    }}
                  >
                    Selecione um pet acima.
                  </Text>
                ) : (
                  <Text
                    style={{
                      fontSize: 18,
                      color: "#1A1A1A",
                      marginTop: 50,
                      fontWeight: "bold",
                    }}
                  >
                    Nenhum pet cadastrado.
                  </Text>
                )}
              </View>
            )}
          </View>

          {selectedId && (
            <TouchableOpacity
              style={[styles.btnAcaoGeral, styles.sombra, { marginBottom: 20 }]}
              onPress={() => Alert.alert("Passeio Iniciado!")}
            >
              <Text style={styles.txtBtnIniciar}>INICIAR O PASSEIO</Text>
            </TouchableOpacity>
          )}
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: "#CD8D00" },
  safeArea: { flex: 1, paddingHorizontal: 20, justifyContent: "space-between" },
  header: { marginTop: "8%", flexDirection: "row", alignItems: "flex-end" },
  iconPequeno: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    textTransform: "uppercase",
    color: "#1A1A1A",
    fontFamily:
      Platform.OS === "ios" ? "Arial Rounded MT Bold" : "sans-serif-medium",
  },
  linhaSelecao: { flexDirection: "row", alignItems: "center", marginTop: 15 },
  labelPet: {
    fontSize: 18,
    fontWeight: "bold",
    marginRight: 10,
    fontFamily:
      Platform.OS === "ios" ? "Arial Rounded MT Bold" : "sans-serif-medium",
  },
  sombra: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: "#fff",
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  chipAtivo: { backgroundColor: "#2C2C2C", borderColor: "#2C2C2C" },
  chipNovo: {
    borderStyle: "dashed",
    borderColor: "#2C2C2C",
    borderWidth: 1.5,
    backgroundColor: "transparent",
  },
  txtBranco: { color: "#fff", fontWeight: "bold" },
  txtPreto: { color: "#1A1A1A", fontWeight: "bold" },
  corpo: { flex: 1, paddingVertical: 10 },
  fotoContainerPasseio: { alignSelf: "flex-end", alignItems: "center" },
  fotoPetGrande: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#2C2C2C",
  },
  txtVerPerfil: {
    color: "#004080",
    fontSize: 16,
    marginTop: 10,
    fontWeight: "bold",
  },
  informacoesAbaixo: { width: "100%", marginTop: 10 },
  campo: { fontSize: 24, marginBottom: 10, color: "#1A1A1A" },
  labelBold: { fontWeight: "bold", fontSize: 24 },
  vazioContainer: { alignItems: "center" },
  btnAcaoGeral: {
    backgroundColor: "#2C2C2C",
    padding: 20,
    borderRadius: 35,
    alignItems: "center",
  },
  txtBtnIniciar: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  rodape: { paddingBottom: 20 },
  fotoContainerCadastro: { alignItems: "center", marginVertical: 20 },
  btnAddFoto: { alignItems: "center" },
  txtAddFoto: {
    color: "#2C2C2C",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 10,
  },
  formArea: { width: "100%", marginBottom: 20 },
  inputCadastro: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ccc",
    fontStyle: "italic",
  },
  btnCancelarCadastro: { alignItems: "center", marginTop: 15 },
  txtCancelar: { color: "#8A0000", fontWeight: "bold", fontSize: 16 },
});
