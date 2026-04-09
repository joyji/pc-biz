import CryptoJS from "crypto-js";

const key = "VlnfPqMMMxZmnqpa";
export const encrypt = (data, iv, type = "string") => {
  const tempData = type === "string" ? data : JSON.stringify(data);
  return CryptoJS.AES.encrypt(tempData, CryptoJS.enc.Utf8.parse(key), {
    iv: CryptoJS.enc.Utf8.parse(iv),
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).toString();
};

export const decrypt = (data, iv, type = "string") => {
  if(!data){
    return data
  }
  const bytes = CryptoJS.AES.decrypt(data, CryptoJS.enc.Utf8.parse(key), {
    iv: CryptoJS.enc.Utf8.parse(iv),
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return type === "string"
    ? bytes.toString(CryptoJS.enc.Utf8)
    : JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
};
