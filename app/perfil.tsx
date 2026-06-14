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
import { Feather } from '@expo/vector-icons';
import api from "../services/api";

export default function Perfil({ pet, aoVoltar, aoSalvar, aoExcluir }) {
  const [editando, setEditando] = useState(false);
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);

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
    setConfirmarExclusao(true);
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
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{flexGrow: 1}} keyboardShouldPersistTaps="handled">
          <View style={styles.fotoContainer}>
            <Image source={getFotoSource()} style={styles.fotoGrande} resizeMode="cover" />
            <View style={styles.overlayEscuro} />
            <View style={styles.headerBotoes}>
               {!editando && (
                 <TouchableOpacity style={styles.btnVoltarFlutuante} onPress={aoVoltar}>
                   <Text style={styles.txtBranco}>VOLTAR</Text>
                 </TouchableOpacity>
               )}
            </View>
            <TouchableOpacity
              style={styles.btnTrocarFotoFlutuante}
              onPress={handleSelecionarFoto}
              activeOpacity={editando ? 0.7 : 1}
              disabled={!editando}
            >
              {editando ? (
                <View style={styles.chipEdicao}>
                   <Text style={styles.txtBtnTrocarFoto}>+ ALTERAR FOTO</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          </View>

          <View style={[styles.cardDetalhes, styles.sombraCard]}>
            <View style={styles.headerCardPerfil}>
              <Text style={styles.tituloPerfil}>{editando ? "Editar Perfil" : "Sobre o Pet"}</Text>
              {!confirmarExclusao && (
                <View style={styles.botoesAcaoPerfil}>
                  <TouchableOpacity onPress={() => setConfirmarExclusao(true)} style={styles.btnAcaoIcone}>
                    <Feather name="trash-2" size={20} color="#FF3B30" />
                  </TouchableOpacity>
                  {!editando && (
                    <TouchableOpacity onPress={() => setEditando(true)} style={styles.btnEditarPerfil}>
                      <Text style={styles.txtEditar}>EDITAR</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>

            {confirmarExclusao ? (
              <View style={styles.caixaConfirmacao}>
                <Text style={styles.txtConfirmacao}>Tem certeza que deseja excluir {pet.nome} permanentemente?</Text>
                <View style={styles.rowBotoesConfirmacao}>
                  <TouchableOpacity style={styles.btnConfirmarExcluir} onPress={aoExcluir}>
                    <Text style={styles.txtBrancoExcluir}>SIM, EXCLUIR</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.btnCancelarExcluir} onPress={() => setConfirmarExclusao(false)}>
                    <Text style={styles.txtCinzaExcluir}>CANCELAR</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.infoArea}>
                <View style={styles.linhaInfo}>
                  <Text style={styles.label}>Nome</Text>
                  {editando ? (
                    <View style={styles.inputWrapper}>
                      <TextInput
                        style={styles.inputSoft}
                        value={nome}
                        onChangeText={setNome}
                        placeholder="Ex: Snuppy"
                        placeholderTextColor="#999"
                      />
                      <Feather name="edit-2" size={18} color="#999" style={styles.iconInput} />
                    </View>
                  ) : (
                    <Text style={styles.valor}>{nome}</Text>
                  )}
                </View>

                <View style={styles.linhaInfo}>
                  <Text style={styles.label}>Raça</Text>
                  {editando ? (
                    <View style={styles.inputWrapper}>
                      <TextInput
                        style={styles.inputSoft}
                        value={raca}
                        onChangeText={setRaca}
                        placeholder="Ex: Pinscher"
                        placeholderTextColor="#999"
                      />
                      <Feather name="edit-2" size={18} color="#999" style={styles.iconInput} />
                    </View>
                  ) : (
                    <View style={styles.chipPastel}>
                      <Text style={styles.txtChipPastel}>{raca}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.linhaInfo}>
                  <Text style={styles.label}>Tutor</Text>
                  <View style={styles.chipPastel}>
                    <Text style={styles.txtChipPastel}>{tutor}</Text>
                  </View>
                </View>

                <View style={styles.linhaInfo}>
                  <Text style={styles.label}>Cotutores</Text>
                  {editando ? (
                    <View style={styles.inputWrapper}>
                      <TextInput
                        style={styles.inputSoft}
                        value={cotutores}
                        onChangeText={setCotutores}
                        placeholder="Nomes separados por vírgula"
                        placeholderTextColor="#999"
                      />
                      <Feather name="edit-2" size={18} color="#999" style={styles.iconInput} />
                    </View>
                  ) : (
                    <View style={styles.rowPills}>
                      {cotutores ? cotutores.split(",").map((c, i) => (
                        <View key={i} style={styles.outlinePill}>
                          <Text style={styles.txtOutlinePill}>{c.trim()}</Text>
                        </View>
                      )) : null}
                    </View>
                  )}
                </View>

                {!editando && passeios.length > 0 && (
                  <View style={styles.areaPasseios}>
                    <Text style={styles.label}>Últimos Passeios</Text>
                    {passeios.map((p) => (
                      <View key={p.id} style={styles.itemPasseio}>
                        <Text style={styles.txtPasseio}>
                          {p.data} - {p.autor} ({p.km}km)
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {editando && (
                  <View style={styles.rodapePerfil}>
                    <View style={styles.rowBotoes}>
                      <TouchableOpacity
                        style={[styles.btnAcaoGeral, styles.sombraCard, { width: "48%" }]}
                        onPress={() => {
                          aoSalvar({ nome, raca, tutor, cotutores, foto });
                          setEditando(false);
                        }}
                      >
                        <Text style={styles.txtBtnGeral}>SALVAR</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.btnAcaoGeralSecundario, { width: "48%" }]}
                        onPress={() => {
                          setEditando(false);
                          setNome(pet ? pet.nome : "");
                          setRaca(pet ? pet.raca : "");
                          setTutor(pet ? pet.criadorId : "");
                          setCotutores(pet && pet.coTutoresIds ? pet.coTutoresIds.join(", ") : "");
                          setFoto(pet ? pet.fotoUrl : null);
                        }}
                      >
                        <Text style={styles.txtBtnSecundario}>CANCELAR</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: "#F7F8FA" },
  
  fotoContainer: {
    width: "100%",
    height: 350,
    position: "relative",
  },
  fotoGrande: {
    width: "100%",
    height: "100%",
  },
  overlayEscuro: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.1)",
  },
  headerBotoes: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
  },
  btnVoltarFlutuante: {
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  txtBranco: { color: "#FFF", fontWeight: "bold", fontSize: 12 },
  
  btnTrocarFotoFlutuante: {
    position: "absolute",
    bottom: 60,
    alignSelf: "center",
    zIndex: 20,
  },
  chipEdicao: {
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#CCC",
  },
  txtBtnTrocarFoto: { color: "#1A1A1A", fontWeight: "bold" },
  
  cardDetalhes: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -40,
    padding: 25,
    paddingBottom: 40,
  },
  sombraCard: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  headerCardPerfil: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  tituloPerfil: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1A1A1A",
    fontFamily: Platform.OS === "ios" ? "Arial Rounded MT Bold" : "sans-serif-medium",
  },
  botoesAcaoPerfil: {
    flexDirection: "row",
    alignItems: "center",
  },
  btnAcaoIcone: {
    marginRight: 15,
    padding: 5,
  },
  btnEditarPerfil: {
    padding: 5,
  },
  txtEditar: {
    color: "#FFB300",
    fontSize: 14,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  
  infoArea: { width: "100%" },
  linhaInfo: { marginBottom: 20 },
  label: {
    fontSize: 13,
    color: "#666666",
    fontWeight: "bold",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  valor: { fontSize: 18, color: "#1A1A1A", fontWeight: "bold" },
  
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7F8FA",
    borderRadius: 12,
    paddingHorizontal: 15,
  },
  inputSoft: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: "#1A1A1A",
  },
  iconInput: {
    marginLeft: 10,
  },
  
  chipPastel: {
    backgroundColor: "#FFF9E6",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    alignSelf: "flex-start",
  },
  txtChipPastel: { color: "#FFB300", fontWeight: "bold", fontSize: 14 },
  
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

  areaPasseios: {
    marginTop: 10,
    backgroundColor: "#F7F8FA",
    padding: 20,
    borderRadius: 20,
  },
  itemPasseio: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: "#EAEAEA",
  },
  txtPasseio: { fontSize: 16, color: "#1A1A1A" },

  rodapePerfil: { marginTop: 30 },
  rowBotoes: { flexDirection: "row", justifyContent: "space-between" },
  btnAcaoGeral: {
    backgroundColor: "#1A1A1A",
    paddingVertical: 18,
    borderRadius: 100,
    alignItems: "center",
  },
  btnAcaoGeralSecundario: {
    backgroundColor: "#EAEAEA",
    paddingVertical: 18,
    borderRadius: 100,
    alignItems: "center",
  },
  txtBtnGeral: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  txtBtnSecundario: { color: "#1A1A1A", fontSize: 16, fontWeight: "bold" },
  
  caixaConfirmacao: {
    backgroundColor: "#FFF0F0",
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#FFD6D6",
  },
  txtConfirmacao: {
    color: "#D32F2F",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  rowBotoesConfirmacao: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  btnConfirmarExcluir: {
    backgroundColor: "#D32F2F",
    paddingVertical: 12,
    borderRadius: 10,
    width: "48%",
    alignItems: "center",
  },
  txtBrancoExcluir: { color: "#FFF", fontWeight: "bold" },
  btnCancelarExcluir: {
    backgroundColor: "#FFF",
    paddingVertical: 12,
    borderRadius: 10,
    width: "48%",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CCC",
  },
  txtCinzaExcluir: { color: "#666", fontWeight: "bold" },

  btnExcluir: { marginTop: 25, alignItems: "center" },
  txtExcluir: { color: "#FF3B30", fontWeight: "bold", fontSize: 14, textDecorationLine: "underline" },
});
