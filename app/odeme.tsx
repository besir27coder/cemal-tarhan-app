import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Empty, Row } from "@/components/ui";
import { placeOrder } from "@/lib/api";
import { tl } from "@/lib/format";
import { useCartSummary, useStore } from "@/lib/store";
import { colors, radius } from "@/lib/theme";
import type { CheckoutInfo } from "@/lib/types";
import iller from "@/data/tr-iller.json";
import { LEGAL_TEXTS } from "@/data/legal";

const IL = iller as Record<string, string[]>;
const INFO_KEY = "ct-app-checkout-info-v1";
const EMPTY: CheckoutInfo = { ad: "", tel: "", eposta: "", il: "", ilce: "", adres: "", not: "" };

function validate(info: CheckoutInfo): Partial<Record<keyof CheckoutInfo, string>> {
  const e: Partial<Record<keyof CheckoutInfo, string>> = {};
  if (info.ad.trim().length < 2) e.ad = "Ad soyad girin";
  if (!/^0?5\d{9}$/.test(info.tel.replace(/\s/g, ""))) e.tel = "Geçerli bir cep telefonu girin (05XX...)";
  if (!/^\S+@\S+\.\S+$/.test(info.eposta.trim())) e.eposta = "Geçerli e-posta girin";
  if (!IL[info.il]) e.il = "İl seçin";
  if (!IL[info.il]?.includes(info.ilce)) e.ilce = "İlçe seçin";
  if (info.adres.trim().length < 10) e.adres = "Açık adresi girin";
  return e;
}

export default function Checkout() {
  const { clearCart } = useStore();
  const { lines, subtotal, discount, shipping, codFee, total } = useCartSummary();
  const [info, setInfo] = useState<CheckoutInfo>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutInfo, string>>>({});
  const [agree, setAgree] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [picker, setPicker] = useState<"il" | "ilce" | null>(null);
  const checkoutKey = useRef(Crypto.randomUUID());

  useEffect(() => { AsyncStorage.getItem(INFO_KEY).then((v) => { if (v) try { setInfo({ ...EMPTY, ...JSON.parse(v) }); } catch {} }); }, []);

  if (!lines.length) return <Empty icon="bag-outline" title="Sepetiniz boş"><Button title="Alışverişe dön" onPress={() => router.navigate("/")} /></Empty>;

  const set = (key: keyof CheckoutInfo) => (value: string) => { setInfo((i) => ({ ...i, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined })); };

  const submit = async () => {
    const e = validate(info);
    setErrors(e);
    if (Object.keys(e).length) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}); return; }
    if (!agree) { setServerError("Lütfen mesafeli satış sözleşmesi, ön bilgilendirme ve KVKK metinlerini onaylayın."); return; }
    setSending(true); setServerError(null);
    try {
      const order = await placeOrder({ items: lines, info: { ...info, ad: info.ad.trim(), eposta: info.eposta.trim(), adres: info.adres.trim() }, checkoutKey: checkoutKey.current });
      AsyncStorage.setItem(INFO_KEY, JSON.stringify({ ...info, not: "" })).catch(() => {});
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      clearCart();
      router.replace({ pathname: "/siparis-tamam", params: { no: order.no, total: String(order.total) } });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Sipariş gönderilemedi.");
    } finally { setSending(false); }
  };

  return (
    <SafeAreaView edges={["bottom"]} style={{ flex: 1, backgroundColor: colors.white }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.h}>Teslimat bilgileri</Text>
          <Field label="Ad soyad" value={info.ad} onChangeText={set("ad")} error={errors.ad} autoComplete="name" textContentType="name" />
          <Field label="Cep telefonu" value={info.tel} onChangeText={set("tel")} error={errors.tel} keyboardType="phone-pad" placeholder="05XX XXX XX XX" autoComplete="tel" textContentType="telephoneNumber" />
          <Field label="E-posta" value={info.eposta} onChangeText={set("eposta")} error={errors.eposta} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Select label="İl" value={info.il} error={errors.il} onPress={() => setPicker("il")} />
            <Select label="İlçe" value={info.ilce} error={errors.ilce} disabled={!info.il} onPress={() => setPicker("ilce")} />
          </View>
          <Field label="Açık adres" value={info.adres} onChangeText={set("adres")} error={errors.adres} multiline autoComplete="street-address" textContentType="fullStreetAddress" />
          <Field label="Sipariş notu (isteğe bağlı)" value={info.not ?? ""} onChangeText={set("not")} multiline />

          <Text style={[styles.h, { marginTop: 18 }]}>Ödeme yöntemi</Text>
          <View style={styles.method}>
            <Ionicons name="cash-outline" size={22} color={colors.ink} />
            <View style={{ flex: 1 }}>
              <Text style={styles.methodTitle}>Kapıda ödeme</Text>
              <Text style={styles.methodText}>Ürünü teslim alırken nakit veya kartla ödeyin.</Text>
            </View>
            <Ionicons name="checkmark-circle" size={22} color={colors.ink} />
          </View>

          <Text style={[styles.h, { marginTop: 18 }]}>Sipariş özeti</Text>
          {lines.map((l) => <Row key={l.lineId} label={`${l.product.name} · ${l.size}`} value={tl(l.product.price)} />)}
          <View style={styles.sep} />
          <Row label="Ara toplam" value={tl(subtotal)} />
          {discount > 0 && <Row label="Sepet indirimi" value={`−${tl(discount)}`} tone="sale" />}
          <Row label="Kargo" value={shipping ? tl(shipping) : "Ücretsiz"} />
          <Row label="Kapıda ödeme hizmet bedeli" value={tl(codFee)} />
          <Row label="Toplam" value={tl(total)} strong />

          <View style={{ marginTop: 20, gap: 8 }}>
            {LEGAL_TEXTS.map((doc) => <LegalDoc key={doc.id} title={doc.title} body={doc.body} />)}
          </View>
          <Pressable style={styles.agree} onPress={() => setAgree(!agree)}>
            <Switch value={agree} onValueChange={setAgree} />
            <Text style={styles.agreeText}>Mesafeli satış sözleşmesi, ön bilgilendirme formu ve KVKK aydınlatma metnini okudum, onaylıyorum.</Text>
          </Pressable>
          {serverError && <Text style={styles.serverError}>{serverError}</Text>}
        </ScrollView>
        <View style={styles.bar}>
          <Button title={`Siparişi onayla · ${tl(total)}`} icon="lock-closed-outline" onPress={submit} loading={sending} />
          <Text style={styles.barNote}>Son tutar, sipariş anındaki güncel fiyat ve stokla hesaplanır.</Text>
        </View>
      </KeyboardAvoidingView>
      <Picker open={picker !== null} title={picker === "il" ? "İl seçin" : "İlçe seçin"}
        options={picker === "il" ? Object.keys(IL).sort((a, b) => a.localeCompare(b, "tr")) : (IL[info.il] ?? [])}
        onClose={() => setPicker(null)}
        onSelect={(value) => { if (picker === "il") setInfo((i) => ({ ...i, il: value, ilce: "" })); else set("ilce")(value); setErrors((e) => ({ ...e, il: undefined, ilce: undefined })); setPicker(null); }} />
    </SafeAreaView>
  );
}

function Field({ label, error, ...props }: ComponentProps<typeof TextInput> & { label: string; error?: string }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.muted} {...props} style={[styles.input, props.multiline && { height: 84, textAlignVertical: "top", paddingTop: 12 }, error && styles.inputError]} />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

function LegalDoc({ title, body }: { title: string; body: string }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.doc}>
      <Pressable onPress={() => setOpen(!open)} style={styles.docHead} accessibilityState={{ expanded: open }}>
        <Text style={styles.docTitle}>{title}</Text>
        <Ionicons name={open ? "chevron-up" : "chevron-down"} size={16} color={colors.muted} />
      </Pressable>
      {open && <Text style={styles.docBody}>{body}</Text>}
    </View>
  );
}

function Select({ label, value, error, disabled, onPress }: { label: string; value: string; error?: string; disabled?: boolean; onPress: () => void }) {
  return (
    <View style={{ flex: 1, marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <Pressable disabled={disabled} onPress={onPress} style={[styles.input, styles.select, error && styles.inputError, disabled && { opacity: 0.5 }]}>
        <Text style={{ color: value ? colors.ink : colors.muted, fontSize: 15 }}>{value || `${label} seçin`}</Text>
        <Ionicons name="chevron-down" size={16} color={colors.muted} />
      </Pressable>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

function Picker({ open, title, options, onSelect, onClose }: { open: boolean; title: string; options: string[]; onSelect: (v: string) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => options.filter((o) => o.toLocaleLowerCase("tr-TR").includes(q.toLocaleLowerCase("tr-TR"))), [options, q]);
  useEffect(() => { if (!open) setQ(""); }, [open]);
  return (
    <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.pickerHead}>
          <Text style={styles.h}>{title}</Text>
          <Pressable onPress={onClose} accessibilityLabel="Kapat"><Ionicons name="close" size={26} color={colors.ink} /></Pressable>
        </View>
        <TextInput value={q} onChangeText={setQ} placeholder="Ara" placeholderTextColor={colors.muted} style={[styles.input, { marginHorizontal: 16 }]} />
        <FlatList data={list} keyExtractor={(o) => o} keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => <Pressable onPress={() => onSelect(item)} style={styles.option}><Text style={{ fontSize: 16, color: colors.ink }}>{item}</Text></Pressable>} />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  h: { fontSize: 18, fontWeight: "800", color: colors.ink, marginBottom: 12 },
  label: { fontSize: 12, fontWeight: "700", color: colors.muted, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, paddingHorizontal: 14, height: 48, fontSize: 15, color: colors.ink, backgroundColor: colors.white },
  inputError: { borderColor: colors.sale },
  select: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  error: { color: colors.sale, fontSize: 12, marginTop: 4 },
  method: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1.5, borderColor: colors.ink, borderRadius: radius.md, padding: 14 },
  methodTitle: { fontSize: 15, fontWeight: "800", color: colors.ink },
  methodText: { fontSize: 12, color: colors.muted, marginTop: 2 },
  sep: { height: 1, backgroundColor: colors.line, marginVertical: 8 },
  doc: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm },
  docHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 12 },
  docTitle: { fontSize: 13, fontWeight: "700", color: colors.ink },
  docBody: { fontSize: 12, color: colors.muted, lineHeight: 18, paddingHorizontal: 12, paddingBottom: 12 },
  agree: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 20 },
  agreeText: { flex: 1, fontSize: 12, color: colors.muted, lineHeight: 18 },
  serverError: { color: colors.sale, fontSize: 13, marginTop: 14, fontWeight: "600" },
  bar: { padding: 16, paddingBottom: 8, borderTopWidth: 1, borderTopColor: colors.line, gap: 6 },
  barNote: { fontSize: 11, color: colors.muted, textAlign: "center" },
  pickerHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 },
  option: { paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line },
});
