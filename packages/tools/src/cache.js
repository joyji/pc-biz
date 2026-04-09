const myStorage = localStorage || {};
const __cache = {};
const __wfcache = {};
let __dndCache = {};
import { decrypt, encrypt } from './secret';
const encryptCache = (value)=>{
return  encrypt(typeof value==='string'?value:JSON.stringify(value))
}
const decryptCache = (value)=>{
  try{
    return JSON.parse(decrypt( value))

  }catch(e){
return decrypt( value)
  }
}
export const setDndCache = (key, value) => {
  __dndCache[key] = value;
};

export const getDndCache = (key) => {
  return __dndCache[key];
};

export const deleteDndCache = (key) => {
  delete __dndCache[key];
};

export const deleteAllDndCache = () => {
  __dndCache = {};
};

export const setWFCache = (key, value) => {
  __wfcache[key] = value;
};

export const getWFCache = (key) => {
  return __wfcache[key];
};

export const deleteWFCache = (key) => {
  delete __wfcache[key];
};

export const setCache = (key, value) => {
  __cache[key] = value;
};

export const getCache = (key) => {
  return __cache[key];
};

export const deleteCache = (key) => {
  delete __cache[key];
};

export const getSessionId = () => {
  return decrypt(myStorage.getItem(encrypt("SessionId")));
};

export const setSessionId = (SessionId) => {
  myStorage.setItem(encrypt("SessionId"), encrypt(SessionId));
};

export const getUser = () => {
  return  decryptCache(myStorage.getItem(encrypt("user")) || "{}")
};

export const setUser = (user) => {
  myStorage.setItem(encrypt("user"), encryptCache(user));
};

export const setItem = (key, value) => {
  const _value = encryptCache(value)
  myStorage.setItem(
    encrypt(key),
    _value
  );
  const event = new CustomEvent('sessionStorageChange', { detail: { key, value: value } });  
  window.dispatchEvent(event);  
};

export const getItem = (key) => {
  return decrypt(myStorage.getItem(encrypt(key)));
};
export const removeItem = (key) => {
  return myStorage.removeItem(key);
};

export const clear = () => {
  myStorage.clear();
};
