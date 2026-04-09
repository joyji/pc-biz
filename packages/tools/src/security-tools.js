import crypto from 'crypto-browserify'
import forge from "node-forge";
import { sm2, sm3 } from "sm-crypto";
import { configsInfo } from "./amixconfig";
import SecurityConfig from "./security-config";
import { encrypt } from "./secret";
import { sm4 } from "gm-sm4";
const SM4 = sm4
import { Buffer } from 'buffer';

function AES_encrypt(_KEY_, GCM_IV, str) {
  let cipher = crypto.createCipheriv("aes-128-gcm", _KEY_, GCM_IV);
  let encrypted = cipher.update(str, "utf-8");
  let finalstr = cipher.final();
  let tag = cipher.getAuthTag();
  let res = Buffer.concat([encrypted, finalstr, tag]);
  return res.toString("base64");
}

function AES_getDestinyKey(_KEY_, GCM_IV, str) {
  let data = str.toString();
  //计算摘要和时间戳
  let digestStr = crypto.createHash("md5").update(String(data)).digest("hex");
  let timeStampStr = new Date().getTime(); //毫秒
  let p = {
    digest: digestStr,
    timeStamp: timeStampStr,
    randomCode: Math.uuid(16),
  };
  let destinyKey = AES_encrypt(_KEY_, GCM_IV, JSON.stringify(p));
  return destinyKey.toString();
}

function AES_decrypt(_KEY_, GCM_IV, encryptedData) {
  let decipher = crypto.createDecipheriv("aes-128-gcm", _KEY_, GCM_IV);
  let buffer = Buffer.from(encryptedData, "base64");
  decipher.setAuthTag(buffer.subarray(buffer.length - 16));
  let dataBuffer = buffer.subarray(0, buffer.length - 16);
  let decryptedText = decipher.update(Buffer.from(dataBuffer, "base64"));
  let finalText = decipher.final();
  let plaintText = new TextDecoder("utf8").decode(
    Buffer.concat([decryptedText, finalText])
  );
  return plaintText;
}

function AES_createKey() {
  let len = 16; //16位，对应128为bit随机数，转成base64刚好24位
  let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let charsLength = chars.length;
  let str = "";
  for (let i = 0; i < len; i += 1) {
    str += chars.charAt(Math.floor(Math.random() * charsLength));
  }
  return str;
}

function RSA_encrypt(PUBLIC_KEY, str) {
  let key = forge.pki.publicKeyFromPem(PUBLIC_KEY);
  let plaintText = JSON.stringify(str); // 明文
  let encodedText = encodeURIComponent(plaintText);
  let index = 0;
  let dataLength = encodedText.length;
  let array = [];
  while (index < dataLength) {
    let temp = encodedText.substring(index, index + 62);
    let encrypted = key.encrypt(temp, "RSA-OAEP", {
      md: forge.md.sha256.create(),
      mgf1: {
        md: forge.md.sha1.create(),
      },
    });
    array.push(forge.util.encode64(encrypted));
    index += 62;
  }
  let encryptedData = JSON.stringify(array);
  return encryptedData;
}

function RSA_getDestinyKey(PUBLIC_KEY, str) {
  let data = str.toString();
  //计算摘要和时间戳
  let digestStr = crypto.createHash("md5").update(String(data)).digest("hex");
  let timeStampStr = new Date().getTime(); //毫秒
  let p = {
    digest: digestStr,
    timeStamp: timeStampStr,
    randomCode: Math.uuid(16),
  };
  let destinyKey = RSA_encrypt(PUBLIC_KEY, p);
  return destinyKey.toString();
}

function getDigest(data) {
  if (configsInfo.encryptionType === "DEFAULT") {
    return crypto.createHash("md5").update(String(data)).digest("hex");
  }
  if (configsInfo.encryptionType === "SM") {
    return sm3(data);
  }
}

function AES_createIV() {
  return Math.uuid(16);
}

function SM2_keypair() {
  let keypair = sm2.generateKeyPairHex();
  keypair.publicKey; // 公钥
  keypair.privateKey; // 私钥
}

function SM2_encrypt(publicKey, str) {
  let res = sm2.doEncrypt(str, publicKey);
  return "04" + res.toString("base64");
}

function SM2_decrypt(privateKey, encryptedData) {
  let data = encryptedData.substr(2);
  let plaintText = sm2.doDecrypt(data, privateKey);
  return plaintText;
}
//非对称加密 先sm3 再sm2
function SM2_createDestinyKey(publicKey, str) {
  let data = str.toString();
  //计算摘要和时间戳
  let digestStr = sm3(data);
  let timeStampStr = new Date().getTime(); //毫秒
  let p = {
    digest: digestStr,
    timeStamp: timeStampStr,
    randomCode: Math.random(16),
  };
  let destinyKey = SM2_encrypt(publicKey, JSON.stringify(p));
  return destinyKey.toString();
}
//对称加密 sm4
function SM4_encrypt(plainData, key) {
  let sm4Config = {
    key: key,
    mode: "ecb",
    cipherType: "base64",
  };
  let sm4 = new SM4(sm4Config);
  return sm4.encrypt(plainData);
}
//对称解密 sm4
function SM4_decrypt(chiperData, key) {
  let sm4Config = {
    key: key,
    mode: "ecb",
    cipherType: "base64",
  };
  let sm4 = new SM4(sm4Config);
  return sm4.decrypt(chiperData);
}
//对称加密 先sm3 再sm4
function SM4_createDestinyKey(_KEY_, str) {
  let data = str.toString();
  //计算摘要和时间戳
  let digestStr = sm3(data);
  let timeStampStr = new Date().getTime(); //毫秒
  let p = {
    digest: digestStr,
    timeStamp: timeStampStr,
    randomCode: Math.uuid(16),
  };
  let destinyKey = SM4_encrypt(JSON.stringify(p), _KEY_);
  return destinyKey.toString();
}
//非对称加密
function doAsymmetricEncrypt(plainData) {
  if (configsInfo.encryptionType === "DEFAULT") {
    return RSA_encrypt(SecurityConfig.PUBLIC_KEY, plainData);
  }
  if (configsInfo.encryptionType === "SM") {
    return SM2_encrypt(SecurityConfig.SM2_PUBLIC_KEY, plainData);
  }
}
//对称解密
function doSymmetricDecrypt(encryptedData, _KEY_, GCM_IV) {
  if (configsInfo.encryptionType === "DEFAULT") {
    return AES_decrypt(_KEY_, GCM_IV, encryptedData);
  }
  if (configsInfo.encryptionType === "SM") {
    return SM4_decrypt(encryptedData, _KEY_);
  }
}
//明文密码加密
function doPasswordEncrypt(password, iv) {
  if (configsInfo.encryptionType === "DEFAULT") {
    return encrypt(password, iv);
  }
  if (configsInfo.encryptionType === "SM") {
    return SM2_encrypt(SecurityConfig.SM2_PUBLIC_KEY, password);
  }
}
//非对称
function createAsymmetricDestinyKey(encryptedData) {
  if (configsInfo.encryptionType === "DEFAULT") {
    return RSA_getDestinyKey(SecurityConfig.PUBLIC_KEY, encryptedData);
  }
  if (configsInfo.encryptionType === "SM") {
    return SM2_createDestinyKey(SecurityConfig.SM2_PUBLIC_KEY, encryptedData);
  }
}
//对称
function createSymmetricDestinyKey(plainData, _KEY_, GCM_IV) {
  if (configsInfo.encryptionType === "DEFAULT") {
    return AES_getDestinyKey(_KEY_, GCM_IV, plainData);
  }
  if (configsInfo.encryptionType === "SM") {
    return SM4_createDestinyKey(_KEY_, plainData);
  }
}
//创建加密所需key
function createKey() {
  if (configsInfo.encryptionType === "DEFAULT") {
    return AES_createKey();
  }
  if (configsInfo.encryptionType === "SM") {
    let len = 16; //16位，对应128为bit随机数，转成base64刚好24位
    let chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let charsLength = chars.length;
    let str = "";
    for (let i = 0; i < len; i += 1) {
      str += chars.charAt(Math.floor(Math.random() * charsLength));
    }
    return str;
  }
}

export {
  AES_createKey,
  doPasswordEncrypt,
  createKey,
  AES_createIV,
  doAsymmetricEncrypt,
  createAsymmetricDestinyKey,
  doSymmetricDecrypt,
  createSymmetricDestinyKey,
  getDigest,
  AES_getDestinyKey,
  SM4_createDestinyKey,
  SM4_decrypt,
  SM4_encrypt,
  SM2_createDestinyKey,
  SM2_decrypt,
  RSA_getDestinyKey,
  RSA_encrypt,
  AES_decrypt,
  AES_encrypt,
};
