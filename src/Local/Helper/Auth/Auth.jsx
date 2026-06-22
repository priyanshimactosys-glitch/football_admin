import { getToken, getRefreshToken, setToken, removeToken, removeRefreshToken } from "../../../Utilities/auth";

export function getAuth(key = null) {
  return getToken(key) != null || getRefreshToken(key) != null;
}

export function setAuth(auth, key = null) {
  setToken(JSON.stringify(auth), null, key);
}

export function removeAuth(key = null) {
  removeToken(key);
  removeRefreshToken(key);
}


const Auth = {getAuth, setAuth, removeAuth};
export default Auth;