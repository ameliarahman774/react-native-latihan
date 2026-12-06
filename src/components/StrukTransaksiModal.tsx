import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export interface StrukTransaksiData {
    id: string;
    type: 'in' | 'out';
    amount: number;
    walletName: string;
    method: string;
    note?: string | null;
    transactionAt: string;
    balanceAfter?: number | null;
    status?: string;
}

interface StrukTransaksiModalProps {
    visible: boolean;
    data: StrukTransaksiData | null;
    onClose: () => void;
    closeLabel?: string;
}

const MONTH_NAMES = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function formatRupiah(value: number): string {
    return 'Rp ' + Math.max(0, Math.floor(value)).toLocaleString('id-ID', {
        maximumFractionDigits: 0,
    });
}

function formatTanggalLengkap(isoStr: string): string {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}, ${hh}:${mm}:${ss}`;
}

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function buildStrukHtml(data: StrukTransaksiData): string {
    const isCashIn = data.type === 'in';
    const jenis = isCashIn ? 'Cash In (Masuk)' : 'Cash Out (Keluar)';
    const nominal = `${isCashIn ? '+' : '-'}${formatRupiah(data.amount)}`;
    const rows: Array<[string, string]> = [
        ['Status', data.status ?? 'Berhasil'],
        ['Jenis Transaksi', jenis],
        ['Dompet', data.walletName],
        ['Metode / Saluran', data.method],
        ['Catatan', data.note?.trim() || '-'],
        ['Waktu Transaksi', formatTanggalLengkap(data.transactionAt)],
        ['ID Transaksi', data.id],
    ];
    if (data.balanceAfter != null) {
        rows.push(['Saldo Setelah Transaksi', formatRupiah(data.balanceAfter)]);
    }

    const rowsHtml = rows
        .map(
            ([label, value]) => `
                <div class="row">
                    <span class="label">${escapeHtml(label)}</span>
                    <span class="value">${escapeHtml(value)}</span>
                </div>`
        )
        .join('');

    return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Struk Transaksi</title>
<style>
    * { box-sizing: border-box; }
    body {
        margin: 0;
        padding: 32px 20px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
        color: #111827;
        background: #ffffff;
    }
    .struk {
        max-width: 420px;
        margin: 0 auto;
        border: 1px solid #e5e7eb;
        border-radius: 20px;
        padding: 28px 24px;
    }
    .badge {
        width: 56px;
        height: 56px;
        margin: 0 auto 14px;
        border-radius: 50%;
        background: #dcfce7;
        color: #15803d;
        font-size: 30px;
        line-height: 56px;
        text-align: center;
        font-weight: 700;
    }
    h1 {
        margin: 0;
        text-align: center;
        font-size: 20px;
        letter-spacing: 1px;
    }
    .status {
        margin-top: 6px;
        text-align: center;
        color: #15803d;
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 1px;
    }
    .nominal {
        margin: 22px 0 4px;
        text-align: center;
        font-size: 32px;
        font-weight: 800;
        color: ${isCashIn ? '#15803d' : '#c81e1e'};
    }
    .jenis {
        text-align: center;
        color: #6b7280;
        font-size: 13px;
        margin-bottom: 20px;
    }
    .dashed {
        border-top: 2px dashed #d1d5db;
        margin: 18px 0;
    }
    .row {
        display: flex;
        justify-content: space-between;
        gap: 24px;
        padding: 7px 0;
        font-size: 13px;
    }
    .label { color: #6b7280; flex-shrink: 0; }
    .value { font-weight: 600; text-align: right; word-break: break-word; }
    .footer {
        margin-top: 20px;
        text-align: center;
        color: #9ca3af;
        font-size: 11px;
        line-height: 1.6;
    }
</style>
</head>
<body>
    <main class="struk">
        <div class="badge">&#10003;</div>
        <h1>STRUK TRANSAKSI</h1>
        <div class="status">${escapeHtml((data.status ?? 'Berhasil').toUpperCase())}</div>
        <div class="nominal">${escapeHtml(nominal)}</div>
        <div class="jenis">${escapeHtml(jenis)}</div>
        <div class="dashed"></div>
        ${rowsHtml}
        <div class="dashed"></div>
        <div class="footer">
            Struk ini dibuat otomatis dari data transaksi.<br />
            Simpan sebagai bukti transaksi Anda.
        </div>
    </main>
</body>
</html>`;
}

function StrukRow({ label, value }: { label: string; value: string }) {
    return (
        <View className="flex-row justify-between items-start gap-4 py-1.5">
            <Text className="text-[12.5px] text-[#6B7280]">{label}</Text>
            <Text className="flex-1 text-right text-[12.5px] font-semibold text-[#111827]">
                {value}
            </Text>
        </View>
    );
}

export default function StrukTransaksiModal({
    visible,
    data,
    onClose,
    closeLabel = 'Tutup',
}: StrukTransaksiModalProps) {
    const [generating, setGenerating] = useState(false);

    const handleGeneratePdf = async () => {
        if (!data || generating) return;
        try {
            setGenerating(true);
            const html = buildStrukHtml(data);

            if (Platform.OS === 'web') {
                // Di web, dialog cetak browser dipakai untuk menyimpan struk sebagai PDF.
                await Print.printAsync({ html });
                return;
            }

            const { uri } = await Print.printToFileAsync({
                html,
                width: 420,
                height: 720,
            });

            if (!(await Sharing.isAvailableAsync())) {
                Alert.alert(
                    'Struk Berhasil Dibuat',
                    'PDF struk sudah dibuat, tetapi fitur berbagi tidak tersedia di perangkat ini.'
                );
                return;
            }

            await Sharing.shareAsync(uri, {
                mimeType: 'application/pdf',
                UTI: '.pdf',
                dialogTitle: 'Bagikan Struk Transaksi',
            });
        } catch (error: any) {
            Alert.alert(
                'Gagal Membuat Struk',
                error?.message || 'Terjadi kesalahan saat membuat PDF struk.'
            );
        } finally {
            setGenerating(false);
        }
    };

    const isCashIn = data?.type === 'in';

    return (
        <Modal
            visible={visible && !!data}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable
                onPress={onClose}
                className="flex-1 bg-black/50 items-center justify-center p-5"
            >
                <Pressable
                    onPress={() => {}}
                    className="w-full max-w-[380px] max-h-[92%] bg-white rounded-[24px] p-5"
                >
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <View className="items-center">
                            <View className="w-14 h-14 rounded-full bg-[#DCFCE7] items-center justify-center">
                                <Feather name="check" size={28} color="#15803D" />
                            </View>
                            <Text className="mt-3 text-[17px] font-extrabold tracking-[1px] text-[#111827]">
                                STRUK TRANSAKSI
                            </Text>
                            <Text className="mt-1 text-[12px] font-bold tracking-[1px] text-[#15803D]">
                                {(data?.status ?? 'Berhasil').toUpperCase()}
                            </Text>
                            <Text
                                className={`mt-4 text-[30px] font-extrabold ${
                                    isCashIn ? 'text-[#15803D]' : 'text-[#C81E1E]'
                                }`}
                            >
                                {data
                                    ? `${isCashIn ? '+' : '-'}${formatRupiah(data.amount)}`
                                    : ''}
                            </Text>
                            <Text className="text-[12.5px] text-[#6B7280]">
                                {isCashIn ? 'Cash In (Masuk)' : 'Cash Out (Keluar)'}
                            </Text>
                        </View>

                        <View className="my-4 border-t border-dashed border-slate-300" />

                        {data && (
                            <View>
                                <StrukRow label="Dompet" value={data.walletName} />
                                <StrukRow label="Metode / Saluran" value={data.method} />
                                <StrukRow label="Catatan" value={data.note?.trim() || '-'} />
                                <StrukRow
                                    label="Waktu Transaksi"
                                    value={formatTanggalLengkap(data.transactionAt)}
                                />
                                <StrukRow label="ID Transaksi" value={data.id} />
                                {data.balanceAfter != null && (
                                    <StrukRow
                                        label="Saldo Setelah Transaksi"
                                        value={formatRupiah(data.balanceAfter)}
                                    />
                                )}
                            </View>
                        )}

                        <View className="my-4 border-t border-dashed border-slate-300" />

                        <Text className="text-center text-[11px] leading-[16px] text-[#9CA3AF]">
                            Struk ini dibuat otomatis dari data transaksi.
                        </Text>
                    </ScrollView>

                    <TouchableOpacity
                        onPress={handleGeneratePdf}
                        disabled={generating}
                        activeOpacity={0.85}
                        className="mt-5 bg-[#3828D0] rounded-full py-3.5 flex-row items-center justify-center gap-2"
                        style={{ opacity: generating ? 0.7 : 1 }}
                    >
                        {generating ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                            <MaterialCommunityIcons
                                name="receipt-text-outline"
                                size={19}
                                color="#FFFFFF"
                            />
                        )}
                        <Text className="text-[14px] font-bold text-white">
                            {generating
                                ? 'Membuat PDF...'
                                : Platform.OS === 'web'
                                  ? 'Unduh / Cetak PDF Struk'
                                  : 'Bagikan PDF Struk'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={onClose}
                        disabled={generating}
                        activeOpacity={0.8}
                        className="mt-2.5 border border-[#E2E6F0] rounded-full py-3.5 items-center"
                    >
                        <Text className="text-[14px] font-bold text-[#111827]">
                            {closeLabel}
                        </Text>
                    </TouchableOpacity>
                </Pressable>
            </Pressable>
        </Modal>
    );
}
