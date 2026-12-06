import { ActionButton, CardDompet, LoadingUi, MyButton, StrukTransaksiModal, TransactionList } from '@/components';
import type { StrukTransaksiData } from '@/components/StrukTransaksiModal';
import { CARD_THEMES, DEFAULT_CARD_ACCENT, DEFAULT_CARD_THEME } from '@/constants/cardThemes';
import { useAppSelector } from '@/store/hooks';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Platform, RefreshControl, ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { supabase } from '../../../../lib/supabase';

function formatTanggalHarian(isoStr: string): string {
    const d = new Date(isoStr);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const now = new Date();
    const isToday =
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate();
    if (isToday) return `Hari ini, ${hh}:${mm}`;
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}, ${hh}:${mm}`;
}

export default function AdminHomeScreen() {
    const { user } = useAppSelector((state) => state.auth);
    const [loading, setLoading] = useState(false)
    const router = useRouter();
    const [dataDompet, setDataDompet] = useState<any[]>([])
    const [dataTransaksi, setDataTransaksi] = useState<any[]>([])
    const [strukData, setStrukData] = useState<StrukTransaksiData | null>(null)
    const [strukVisible, setStrukVisible] = useState(false)
    const [showAllTransaksi, setShowAllTransaksi] = useState(false)
    const { width } = useWindowDimensions()
    const CARD_GAP = 12
    const cardWidth = Math.min(width * 0.82, 380)

    const onLoadData = useCallback(async ()=>{
        try {
            setLoading(true)
             const { data, error } = await supabase
                    .from('dompet')
                    .select()
            if (error) throw error
            setDataDompet(data ?? [])

            // Transaksi hari ini, atau semua kalau "Lihat Semua" aktif.
            // Error di transaksi (mis. tabelnya belum dibuat) nggak boleh
            // bikin daftar dompet ikut hilang.
            let transaksiQuery = supabase
                    .from('transaksi')
                    .select('*')
                    .order('transaction_at', { ascending: false })
            if (!showAllTransaksi) {
                const now = new Date()
                const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
                transaksiQuery = transaksiQuery.gte('transaction_at', startOfDay.toISOString())
            }
            const { data: transaksi, error: transaksiError } = await transaksiQuery
            if (transaksiError) {
                console.log('Error saat load transaksi:', transaksiError);
                setDataTransaksi([])
            } else {
                setDataTransaksi(transaksi ?? [])
            }
        }catch (error:any) {
            console.log('Error saat load data:', error);
        }finally {
            setLoading(false)
        }
    }, [showAllTransaksi])

    // Muat ulang tiap home kembali fokus, mis. habis tambah dompet/transaksi
    useFocusEffect(
        useCallback(() => {
            onLoadData()
        }, [onLoadData])
    )

    const onHapusDompet = (item: any) => {
        const doDelete = async () => {
            try {
                setLoading(true)
                const { error } = await supabase.from('dompet').delete().eq('id', item.id)
                if (error) throw error
                await onLoadData()
            } catch (error:any) {
                Alert.alert('Error', error.message || 'Gagal menghapus dompet')
            } finally {
                setLoading(false)
            }
        }
        const message = `Dompet "${item.name}" akan dihapus permanen, termasuk transaksi di dompet ini. Lanjutkan?`
        if (Platform.OS === 'web') {
            if (globalThis.confirm?.(message)) doDelete()
        } else {
            Alert.alert('Hapus Dompet', message, [
                { text: 'Batal', style: 'cancel' },
                { text: 'Hapus', style: 'destructive', onPress: doDelete },
            ])
        }
    }

    const totalSaldo = useMemo(
        () => dataDompet.reduce((acc, d) => acc + (Number(d.balance) || 0), 0),
        [dataDompet]
    );

    return (
        <>
        <ScrollView
            refreshControl={
                <RefreshControl refreshing={loading} onRefresh={onLoadData} />
            }
        >
            <View className='p-2 bg-white'>
                <LoadingUi visible={loading}/>

                <CardDompet
                    saldo={totalSaldo}        // sebelumnya: saldo={200}
                    namaDompet="TOTAL SALDO TERGABUNG"
                    nomorKartu="T001"
                    theme={DEFAULT_CARD_THEME}
                    accentColor={DEFAULT_CARD_ACCENT.color}
                />

                <View className="flex-row gap-3 py-5">
                    <ActionButton 
                        type="cash-in" 
                        onPress={() => router.push({ pathname: '/transaksi/form', params: { type: 'in' } })} 
                    />
                    <ActionButton 
                        type="cash-out" 
                        onPress={() => router.push({ pathname: '/transaksi/form', params: { type: 'out' } })} 
                    />
                </View>
                <View className='flex gap-2 flex-row justify-between py-4'>
                    <MyButton 
                        text="Tambah Dompet"
                        btnType="Primary"
                        action={() => router.push({ pathname: '/(admin)/dompet', params: { type: 'out' } })} 
                    />
                </View>

                <View className='flex gap-2 flex-row justify-between items-center pt-2 pb-1'>
                    <Text className='text-[18px] font-semibold text-[#131B2E]'>Dompet Saya</Text>
                    <Text className='text-[12px] text-[#6B7280]'>{dataDompet.length} dompet</Text>
                </View>

                {dataDompet.length === 0 ? (
                    <View className="items-center py-6">
                        <Text className="text-[13px] text-[#6B7280]">Belum ada dompet, tambah dulu ya</Text>
                    </View>
                ) : (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        snapToInterval={cardWidth + CARD_GAP}
                        decelerationRate="fast"
                        contentContainerStyle={{ paddingVertical: 12, gap: CARD_GAP }}
                    >
                        {dataDompet.map((item) => (
                            <View key={item.id} style={{ width: cardWidth }}>
                                <CardDompet
                                    saldo={Number(item.balance) || 0}
                                    namaDompet={item.name}
                                    nomorKartu={String(item.id ?? '').slice(-4).padStart(4, '0')}
                                    theme={CARD_THEMES.find((theme) => theme.id === (item.cardbackground || item.cardBackground)) ?? DEFAULT_CARD_THEME}
                                    accentColor={item.cardcolor || item.cardColor || DEFAULT_CARD_ACCENT.color}
                                />
                                <View className="flex-row gap-2 mt-2">
                                    <TouchableOpacity
                                        onPress={() => router.push({ pathname: '/(admin)/dompet', params: { id: String(item.id) } })}
                                        className="flex-1 flex-row items-center justify-center gap-1.5 border border-[#E2E6F0] bg-white rounded-full py-2.5"
                                    >
                                        <Feather name="edit-2" size={14} color="#3525CD" />
                                        <Text className="text-[13px] font-bold text-[#3525CD]">Edit</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => onHapusDompet(item)}
                                        className="flex-1 flex-row items-center justify-center gap-1.5 border border-[#FECACA] bg-[#FEF2F2] rounded-full py-2.5"
                                    >
                                        <Feather name="trash-2" size={14} color="#DC2626" />
                                        <Text className="text-[13px] font-bold text-[#DC2626]">Hapus</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))}
                    </ScrollView>
                )}

                <View className='flex gap-2 flex-row justify-between py-4'>
                    <View>
                        <Text className='text-[18px] text-[#131B2E]'>{showAllTransaksi ? 'Semua Transaksi' : 'Transaksi Hari Ini'}</Text>
                    </View>
                    <View className='flex-row items-center gap-3'>
                        <TouchableOpacity
                            onPress={() => setShowAllTransaksi((prev) => !prev)}>
                            <Text className='text-[#3525CD]'>{showAllTransaksi ? 'Hari Ini Saja' : 'Lihat Semua'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={onLoadData}
                            disabled={loading}
                            className="w-8 h-8 items-center justify-center rounded-full bg-[#ECEEF8]"
                            accessibilityLabel="Muat ulang transaksi hari ini"
                        >
                            {loading ? (
                                <ActivityIndicator size="small" color="#3525CD" />
                            ) : (
                                <Feather name="refresh-cw" size={16} color="#3525CD" />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                
                <View className="gap-3">
                    {dataTransaksi.length === 0 ? (
                        <View className="items-center py-8">
                            <Text className="text-[13px] text-[#6B7280]">{showAllTransaksi ? 'Belum ada transaksi' : 'Belum ada transaksi hari ini'}</Text>
                        </View>
                    ) : (
                        dataTransaksi.map((item) => (
                            <TransactionList
                                key={item.id}
                                title={item.note || item.method || 'Transaksi'}
                                walletName={dataDompet.find((d) => String(d.id) === String(item.dompet_id))?.name}
                                date={formatTanggalHarian(item.transaction_at)}
                                amount={Number(item.amount)}
                                type={item.type === 'in' ? 'in' : 'out'}
                                status="Berhasil"
                                onPress={() => {
                                    setStrukData({
                                        id: String(item.id),
                                        type: item.type === 'in' ? 'in' : 'out',
                                        amount: Number(item.amount),
                                        walletName: dataDompet.find((d) => String(d.id) === String(item.dompet_id))?.name || 'Dompet',
                                        method: item.method || '-',
                                        note: item.note || '-',
                                        transactionAt: item.transaction_at,
                                        status: 'Berhasil',
                                    });
                                    setStrukVisible(true);
                                }}
                            />
                        ))
                    )}
                </View>
            </View>
        </ScrollView>
        <StrukTransaksiModal
            visible={strukVisible}
            data={strukData}
            onClose={() => setStrukVisible(false)}
        />
        </>
    );
}
  