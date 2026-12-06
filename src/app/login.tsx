import { LoadingUi, MyButton, MyTextInput } from "@/components";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { supabase } from "../../lib/supabase";
import { useAppDispatch } from "../store/hooks";
import { setAuth } from "../store/slices/authSlice";

export default function LoginScreen() {
  const [email, onChangeEmail] = React.useState("");
  const [password, onChangePassword] = React.useState("");
  const [loading, setLoading] = React.useState(false)
  const router = useRouter();
  const dispatch = useAppDispatch();

  const onLoginPress = async () => {
    try{
      setLoading(true)
      const normalizedEmail = email.trim()

      if(normalizedEmail.length <1 || password.length < 1) {
        throw new Error('Please fill in all fields')
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password: password,
      })

      if (error) {
        throw new Error(error.message)
      }

      dispatch(
        setAuth({
          user: data.user,
          session: data.session,
        })
      );
      
      
      router.replace("/(admin)/home");
    }catch(error:any){
      console.log('[onLoginPress]',error)
      Alert.alert('Error', error.message)
    }finally{
      setLoading(false)
    }
  }


  const onForgotPasswordPress = async () => {
    try {
      const normalizedEmail = email.trim()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new Error('Isi email yang valid dulu, baru klik Forgot Password')
      }
      setLoading(true)
      const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail)
      if (error) throw error
      Alert.alert('Info', 'Link reset password sudah dikirim ke email kamu. Cek inbox ya.')
    } catch (error:any) {
      Alert.alert('Error', error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView style={styles.body}>
      <View style={styles.container}>
        <View style={styles.titleContainer}>
          <Text style={styles.textTitle}>Login here</Text>
          <Text style={styles.textDesc}>Welcome back you've been missed!</Text>
        </View>

        <View style={styles.inputContainer}>
          <MyTextInput
            placeholder="Email"
            onChangeText={onChangeEmail}
            value={email}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          
          <MyTextInput
            placeholder="Password"
            onChangeText={onChangePassword}
            value={password}
            secureTextEntry
          />
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity onPress={onForgotPasswordPress}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>
          <MyButton
            text="Sign in"
            btnType='Primary'
            action={onLoginPress}/>

          <MyButton
            text="Create new account"
            btnType='Secondary'
            action={() => router.push('/register')}/>
        </View>

        <LoadingUi visible={loading}/>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body:{
    backgroundColor:'white'
  },
  container: {
    flex: 1,
    margin: 25,
    flexDirection: 'column',
    gap: 3
  },
  titleContainer:{
    flexDirection: 'column',
    gap: 2,
    marginTop: 80,
    alignItems: 'center'
  },
  textTitle:{
    fontSize: 30,
    color: '#1F41BB',
    textAlign: 'center'
  },
  textDesc:{
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    width: 200
  },
  inputContainer:{
    flexDirection: 'column',
    marginTop: 20
  },
  buttonContainer:{
    display:'flex',
    flexDirection:'column',
    gap: 2,
    marginTop: 20,
  },
  forgotPasswordText:{
    color: '#1F41BB',
    textAlign: 'right',
    marginBottom: 10
  },
  buttonBottomContainer:{
    display:'flex',
    flexDirection:'column',
    gap: 2,
    marginTop: 50,
  },
  orText:{
    color: '#1F41BB',
    textAlign: 'center',
    marginBottom: 10
  },
  orButtonContainer:{
    display:'flex',
    flexDirection:'row',
    gap: 10,
  }
});
