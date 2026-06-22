import React from 'react'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
// import jwt_decode from "jwt-decode";
const GoogleLoginCom  = ({  clientId, onSuccess, onFailure }) => {
    return (
        <>
            <GoogleOAuthProvider clientId={clientId}>
                <GoogleLogin
                    type="icon"
                    scope="email"
                    onSuccess={response => {
                        const userObject = {}//jwt_decode(response.credential);
                        const { email, sub } = userObject;
                        onSuccess({
                            tokenId: response.credential,
                            googleId: sub,
                            profileObj: {
                                email: email || ''
                            }
                        }, true)
                    }}
                    onError={(user) => onFailure(user, false)}
                />
            </GoogleOAuthProvider>
        </>
    )
}
export default GoogleLoginCom