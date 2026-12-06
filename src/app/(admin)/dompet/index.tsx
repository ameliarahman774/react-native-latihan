import { CardColorPicker, CardDompet, Chip, LoadingUi, MyButton, MyTextInput } from '@/components';
import { CARD_ACCENTS, CARD_THEMES, DEFAULT_CARD_ACCENT, DEFAULT_CARD_THEME } from '@/constants/cardThemes';
import { useAppSelector } from '@/store/hooks';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { supabase } from '../../../../lib/supabase';

export default function AdminDompetScreen() {
    const { user } = useAppSelector((state) => state.auth)
    const [namaDompet, setNamaDompet] = useState('')
    const [saldoAwal, setSaldoAwal] = useState('')
    const [theme, setTheme] = useState(DEFAULT_CARD_THEME)
    const [accent, setAccent] = useState(DEFAULT_CARD_ACCENT)
    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const params = useLocalSearchParams<{ id?: string }>()
    const editId = params.id ? String(params.id) : null
    const isEdit = !!editId

    // Mode edit: ambil data dompet yang mau diubah
    useEffect(() => {
        if (!editId) return
        let isMounted = true
        const loadDompet = async () => {
            try {
                setLoading(true)
                const { data, error } = await supabase
                    .from('dompet')
                    .select('*')
                    .eq('id', editId)
                    .single()
                if (error) throw error
                if (!isMounted || !data) return
                setNamaDompet(data.name ?? '')
                setSaldoAwal(String(Number(data.balance) || 0))
                const foundTheme = CARD_THEMES.find(
                    (item) => item.id === (data.cardbackground || data.cardBackground)
                )
                if (foundTheme) setTheme(foundTheme)
                const foundAccent = CARD_ACCENTS.find(
                    (item) => item.color === (data.cardcolor || data.cardColor)
                )
                if (foundAccent) setAccent(foundAccent)
            } catch (error:any) {
                Alert.alert('Error', error.message || 'Gagal memuat data dompet')
            } finally {
                if (isMounted) setLoading(false)
            }
        }
        loadDompet()
        return () => { isMounted = false }
    }, [editId])

    // ambil angka saja dari input saldo
    const onChangeSaldo = (text: string) => {
        setSaldoAwal(text.replace(/[^0-9]/g, ''))
    }

    const onSimpanDompet = async () => {
        if (loading) return
        try {
            setLoading(true)
            if (namaDompet.trim().length < 1) {
                throw new Error('Nama dompet wajib diisi')
            }
            if (!user?.id) {
                throw new Error('Kamu harus login dulu sebelum menambah dompet')
            }

            const payload = {
                name: namaDompet.trim(),
                cardbackground: theme.id,
                cardcolor: accent.color,
                balance: Number(saldoAwal) || 0,
            }

            const { error } = isEdit
                ? await supabase.from('dompet').update(payload).eq('id', editId)
                : await supabase.from('dompet').insert([{ user_id: user.id, ...payload }])

            if (error) throw error

            router.dismissTo('/(admin)/home')
        }catch (error:any) {
            console.error('Error saat menyimpan dompet:', error);
            Alert.alert('Error', error.message || 'Terjadi kesalahan saat menyimpan dompet');
        }finally {
            setLoading(false)
        }
    }

    const onBatal = () => {
        if (router.canGoBack()) router.back()
    }

    return (
        <ScrollView contentContainerClassName="p-4 bg-white">
            <CardDompet
                saldo={Number(saldoAwal) || 0}
                namaDompet={namaDompet.trim() || 'Dompet Utama'}
                nomorKartu="9021"
                validThru="12/29"
                theme={theme}
                accentColor={accent.color}
            />
            <LoadingUi visible={loading}/>
            
            <View className="mt-6">
                <Text className="text-[14px] font-semibold text-[#0A0A0A] mb-2">Nama Dompet</Text>
                <MyTextInput
                    value={namaDompet}
                    onChangeText={setNamaDompet}
                    placeholder="Contoh: Dompet Utama"
                />

                <Text className="text-[14px] font-semibold text-[#0A0A0A] mb-2">{isEdit ? 'Saldo' : 'Saldo Awal'}</Text>
                <MyTextInput
                    value={saldoAwal}
                    onChangeText={onChangeSaldo}
                    placeholder="0"
                    keyboardType="numeric"
                />

                <CardColorPicker value={theme.id} onChange={setTheme} />

                <View className="mb-[15px]">
                    <View className="flex-row justify-between items-center mb-[10px]">
                        <Text className="text-[14px] font-semibold text-[#0A0A0A]">Warna Huruf & Aksen</Text>
                        <Text className="text-[13px] text-[#626262]">{accent.fullName}</Text>
                    </View>
                    <View className="flex-row gap-2">
                        {CARD_ACCENTS.map((item) => (
                            <Chip
                                key={item.id}
                                label={item.name}
                                dotColor={item.color}
                                selected={item.id === accent.id}
                                onPress={() => setAccent(item)}
                                className="flex-1"
                            />
                        ))}
                    </View>
                </View>
            </View>

            <View className="flex-col gap-2 mt-4">
                <MyButton
                    text={isEdit ? 'Simpan Perubahan' : 'Simpan Dompet'}
                    btnType="Primary"
                    disabled={loading}
                    action={onSimpanDompet}
                />
                <MyButton
                    text="Batal"
                    btnType="Secondary"
                    action={onBatal}
                />
            </View>
        </ScrollView>
    );
}
