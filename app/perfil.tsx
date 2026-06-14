import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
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

export default function Perfil({ pet, aoVoltar, aoSalvar, aoExcluir }) {
  const [editando, setEditando] = useState(false);

  const [nome, setNome] = useState(pet ? pet.nome : "");
  const [raca, setRaca] = useState(pet ? pet.raca : "");
  const [tutor, setTutor] = useState(pet ? pet.criadorId : "");
  const [cotutores, setCotutores] = useState(
    pet && pet.coTutoresIds ? pet.coTutoresIds.join(", ") : ""
  );
  const [foto, setFoto] = useState(pet ? pet.fotoUrl : null);

  const passeios = [];

  // Se não há pet, volta para a tela anterior
  if (!pet) {
    return (
      <SafeAreaProvider>
        <View style={styles.pagina}>
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
              <Text style={styles.titulo}>Perfil</Text>
            </View>
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
              <Text style={{ fontSize: 18, color: "#1A1A1A", fontWeight: "bold" }}>
                Nenhum pet selecionado.
              </Text>
            </View>
            <View style={styles.rodape}>
              <TouchableOpacity
                style={[styles.btnAcaoGeral, styles.sombra]}
                onPress={aoVoltar}
              >
                <Text style={styles.txtBtn}>VOLTAR</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>
      </SafeAreaProvider>
    );
  }

  const abrirGaleria = async () => {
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
      setFoto(result.assets[0].uri);
    }
  };

  const abrirCamera = async () => {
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
      setFoto(result.assets[0].uri);
    }
  };

  const handleSelecionarFoto = async () => {
    if (!editando) return;

    if (Platform.OS === "web") {
      abrirGaleria();
    } else {
      Alert.alert("Foto do Pet", "De onde você quer pegar a foto?", [
        { text: "Tirar Foto", onPress: abrirCamera },
        { text: "Escolher da Galeria", onPress: abrirGaleria },
        { text: "Cancelar", style: "cancel" },
      ]);
    }
  };

  const handleExcluir = () => {
    if (Platform.OS === "web") {
      const confirmado = window.confirm(
        `Tem certeza que deseja excluir o pet ${pet.nome}?`
      );
      if (confirmado) {
        aoExcluir();
      }
    } else {
      Alert.alert(
        "Excluir Pet",
        `Tem certeza que deseja remover o pet ${pet.nome} permanentemente?`,
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Excluir", style: "destructive", onPress: aoExcluir },
        ]
      );
    }
  };

  const getFotoSource = () => {
    if (foto && typeof foto === "string") {
      if (foto.startsWith("file://") || foto.startsWith("http") || foto.startsWith("data:") || foto.startsWith("blob:")) {
        return { uri: foto };
      }
      return { uri: api.defaults.baseURL + foto };
    }
    if (foto) return foto;
    return require("../assets/images/icon-vazio.png");
  };

  return (
    <SafeAreaProvider>
      <View style={styles.pagina}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <Image
              source={require("../assets/images/icon-pequeno.png")}
              style={styles.iconPequeno}
            />
            <Text style={styles.titulo}>Perfil</Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.fotoContainer}>
              <TouchableOpacity
                onPress={handleSelecionarFoto}
                activeOpacity={editando ? 0.7 : 1}
              >
                <Image source={getFotoSource()} style={styles.fotoGrande} />
                {editando && (
                  <Image
                    source={require("../assets/images/EDITAR.png")}
                    style={[styles.fotoGrande, styles.overlayEditar]}
                  />
                )}
              </TouchableOpacity>
              {!editando && (
                <TouchableOpacity
                  onPress={() => setEditando(true)}
                  style={styles.btnEditar}
                >
                  <Text style={styles.txtEditar}>Editar</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.infoArea}>
              <View style={styles.linhaInfo}>
                <Text style={styles.label}>Nome: </Text>
                {editando ? (
                  <TextInput
                    style={styles.input}
                    value={nome}
                    onChangeText={setNome}
                    placeholder="Ex: Snuppy"
                    placeholderTextColor="#999"
                  />
                ) : (
                  <Text style={styles.valor}>{nome}</Text>
                )}
              </View>

              <View style={styles.linhaInfo}>
                <Text style={styles.label}>Raça: </Text>
                {editando ? (
                  <TextInput
                    style={styles.input}
                    value={raca}
                    onChangeText={setRaca}
                    placeholder="Ex: Pinscher"
                    placeholderTextColor="#999"
                  />
                ) : (
                  <Text style={styles.valor}>{raca}</Text>
                )}
              </View>

              <View style={styles.linhaInfo}>
                <Text style={styles.label}>Tutor: </Text>
                {editando ? (
                  <TextInput
                    style={styles.input}
                    value={tutor}
                    onChangeText={setTutor}
                    placeholder="Nome do tutor principal"
                    placeholderTextColor="#999"
                  />
                ) : (
                  <Text style={styles.valor}>{tutor}</Text>
                )}
              </View>

              <View style={styles.linhaInfo}>
                <Text style={styles.label}>Cotutores: </Text>
                {editando ? (
                  <TextInput
                    style={styles.input}
                    value={cotutores}
                    onChangeText={setCotutores}
                    placeholder="Nomes separados por vírgula"
                    placeholderTextColor="#999"
                  />
                ) : (
                  <Text style={styles.valor}>{cotutores}</Text>
                )}
              </View>
            </View>

            {!editando && passeios.length > 0 && (
              <View style={styles.areaPasseios}>
                <Text style={styles.tituloPasseios}>ÚLTIMOS PASSEIOS:</Text>
                {passeios.map((p) => (
                  <View key={p.id} style={styles.itemPasseio}>
                    <Text style={styles.txtPasseio}>
                      {p.data} - {p.autor} ({p.km}km)
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          <View style={styles.rodape}>
            {!editando ? (
              <TouchableOpacity
                style={[styles.btnAcaoGeral, styles.sombra]}
                onPress={aoVoltar}
              >
                <Text style={styles.txtBtn}>VOLTAR</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.areaBotoesEdicao}>
                <View style={styles.rowBotoes}>
                  <TouchableOpacity
                    style={[
                      styles.btnAcaoMetade,
                      styles.sombra,
                      { backgroundColor: "#2C2C2C" },
                    ]}
                    onPress={() => {
                      aoSalvar({
                        nome,
                        raca,
                        tutor,
                        cotutores,
                        foto,
                      });
                      setEditando(false);
                    }}
                  >
                    <Text style={styles.txtBtn}>SALVAR</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.btnAcaoMetade,
                      styles.sombra,
                      { backgroundColor: "#D32F2F" },
                    ]}
                    onPress={() => {
                      setEditando(false);
                      setNome(pet ? pet.nome : "");
                      setRaca(pet ? pet.raca : "");
                      setTutor(pet ? pet.criadorId : "");
                      setCotutores(
                        pet && pet.coTutoresIds
                          ? pet.coTutoresIds.join(", ")
                          : ""
                      );
                      setFoto(pet ? pet.fotoUrl : null);
                    }}
                  >
                    <Text style={styles.txtBtn}>CANCELAR</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={styles.btnExcluir}
                  onPress={handleExcluir}
                >
                  <Text style={styles.txtExcluir}>EXCLUIR PET</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: "#CD8D00" },
  safeArea: { flex: 1, paddingHorizontal: 20 },
  header: {
    marginTop: "8%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  iconPequeno: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    textTransform: "uppercase",
    color: "#1A1A1A",
    fontFamily:
      Platform.OS === "ios" ? "Arial Rounded MT Bold" : "sans-serif-medium",
  },
  fotoContainer: {
    alignSelf: "flex-end",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 20,
  },
  fotoGrande: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#fff",
  },
  overlayEditar: { position: "absolute", opacity: 0.7 },
  btnEditar: { marginTop: 5 },
  txtEditar: {
    color: "#004080",
    fontSize: 16,
    textDecorationLine: "underline",
    fontWeight: "bold",
  },
  infoArea: { width: "100%", marginTop: 5 },
  linhaInfo: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  rowInlineItem: { flexDirection: "row", alignItems: "center" },
  label: { fontWeight: "bold", fontSize: 18, color: "#1A1A1A" },
  valor: { fontSize: 18, color: "#333" },
  input: {
    borderBottomWidth: 1,
    borderColor: "#2C2C2C",
    fontSize: 18,
    flex: 1,
    marginLeft: 5,
    fontStyle: "italic",
    color: "#2C2C2C",
  },
  areaPasseios: {
    marginTop: 10,
    backgroundColor: "rgba(255,255,255,0.4)",
    padding: 15,
    borderRadius: 15,
  },
  tituloPasseios: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 10,
    fontFamily:
      Platform.OS === "ios" ? "Arial Rounded MT Bold" : "sans-serif-medium",
  },
  itemPasseio: {
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderColor: "#555",
  },
  txtPasseio: { fontSize: 16, color: "#1A1A1A" },
  rodape: { paddingVertical: 20 },
  sombra: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  btnAcaoGeral: {
    backgroundColor: "#2C2C2C",
    padding: 18,
    borderRadius: 30,
    alignItems: "center",
  },
  areaBotoesEdicao: { width: "100%" },
  rowBotoes: { flexDirection: "row", justifyContent: "space-between" },
  btnAcaoMetade: {
    width: "48%",
    padding: 18,
    borderRadius: 30,
    alignItems: "center",
  },
  btnExcluir: { marginTop: 15, alignItems: "center", paddingVertical: 10 },
  txtExcluir: {
    color: "#8A0000",
    fontWeight: "bold",
    fontSize: 16,
    textDecorationLine: "underline",
  },
  txtBtn: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
