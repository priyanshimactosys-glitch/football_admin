import React from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import Style from '../onb.module.css'
import Images from 'components/images';
import axios from 'axios';

const GoogleButton = ({ onSubmit = () => { }, ...props } = props) => {
    const login = useGoogleLogin({
        onSuccess: async tokenResponse => {
            try {
                const res = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: {
                        Authorization: `Bearer ${tokenResponse.access_token}`,
                    },
                });
                const { email, sub, given_name, family_name, picture } = res.data;
                const params = {
                    accessToken: tokenResponse.access_token,
                    id: sub,
                    provider: 'google',
                    email: email || "",
                    firstName: given_name || "",
                    lastName: family_name || "",
                    profilePicURL: picture || "",
                }
                onSubmit(params)
            } catch (error) {
                console.error('Failed to fetch user info:', error);
            }
        },
        onError: () => console.log('Login Failed'),
        scope: 'openid email profile',
        flow: 'implicit',
    });
    return (
        <label className={Style.social_btn} onClick={() => login()}>
            <img src={Images.IC_GOOGLE} />
        </label>
    )

}

export default GoogleButton