
import { rest,openModal,ImageViewer,Modal,Message,VideoPlayer } from "@amix/components";
import PDFViewerCase from '../../appframe/ShowCase/Office/PDFViewerCase'
import { Image } from "ant-design-vue";
import { useAppStore } from '@/stores/app'
import {h} from 'vue'
 
export const previewDocument = ({fileId,fileName,contextPath='config'}) =>{
    let store = useAppStore();
    
    let name = fileName;
    const fileType = name.substring(name.lastIndexOf(".") + 1).toLowerCase();
    if (!fileType) return;

    if (['pdf', 'txt', 'json', 'doc', 'docx', 'ppt', 'pptx'].includes(fileType)) {
        const showFileUrl = rest.getRequestURL(`/file/opr/showFile/${fileId}`,false,contextPath);
        store.globalProperties.$flexTabs.open(`在线查看-${name}`, `ShowCase/Office/PDFViewerCase`, {url: showFileUrl,fileName:fileName});
    } else if (['png', 'jpg', 'gif', 'bmp', 'jpeg'].includes(fileType)) {
        // 图片类型用ImageViewer查看
        const showFileUrl = rest.getRequestURL(`/file/opr/showFile/${fileId}`, false,contextPath);
        openModal(h('div',{
            style:{padding:'10px'}
        },[
            h(Image,{
                src:showFileUrl,
            })
        ]),{
            title:'在线查看-'+fileName,
        });
    } else if(['avi','mp4','mkv','mov','wmv','flv'].includes(fileType)){
        const showFileUrl = rest.getRequestURL(`/file/opr/showFile/${fileId}`, false,contextPath);
        openModal(h(VideoPlayer,{videoUrl:showFileUrl}),{title:fileName||'预览'})
    }else{
        Message.error('此文件类型不支持预览，请下载查看!')
    }
}
export const previewDocumentOnModal = ({fileId,fileName,contextPath='config'}) =>{
    let store = useAppStore();
    
    let name = fileName;
    const fileType = name.substring(name.lastIndexOf(".") + 1).toLowerCase();
    if (!fileType) return;

    if (['pdf', 'txt', 'json', 'doc', 'docx', 'ppt', 'pptx'].includes(fileType)) {
        const showFileUrl = rest.getRequestURL(`/file/opr/showFile/${fileId}`,false,contextPath);
        // store.globalProperties.$flexTabs.open(`在线查看-${name}`, `ShowCase/Office/PDFViewerCase`, {url: showFileUrl});
        openModal(h(PDFViewerCase,{param:{fileName:fileName,fileUrl:showFileUrl,offsetTop:260}}),{
            title:fileName||'预览'
        })
    } else if (['png', 'jpg', 'gif', 'bmp', 'jpeg'].includes(fileType)) {
        // 图片类型用ImageViewer查看
        const showFileUrl = rest.getRequestURL(`/file/opr/showFile/${fileId}`, false,contextPath);
        openModal(h('div',{
            style:{padding:'10px'}
        },[
            h(Image,{
                src:showFileUrl,
            })
        ]),{
            title:'在线查看-'+fileName,
        });
    }else if(['avi','mp4','mkv','mov','wmv','flv'].includes(fileType)){
        const showFileUrl = rest.getRequestURL(`/file/opr/showFile/${fileId}`, false,contextPath);
        openModal(h(VideoPlayer,{videoUrl:showFileUrl}),{title:fileName||'预览'})
    }else{
        Message.error('此文件类型不支持预览，请下载查看!')
    }
}
export const validateIDCard = (id) => {
    // 校验身份证长度
    if (!/^\d{17}(\d|X)$/i.test(id)) {
        return false
    }

    // 省份校验：根据身份证号前两位匹配合法省份
    const provinceCode = id.substring(0, 2);
    const validProvinceCodes = [
        "11", "12", "13", "14", "15", "21", "22", "23", "31", "32", "33", "34", "35", "36", "37", "41", "42", "43", "44", "45", "46", "50", "51", "52", "53", "54", "61", "62", "63", "64", "65", "71", "81", "82", "91"
    ];
    if (!validProvinceCodes.includes(provinceCode)) {
        return false
    }

    // 生日校验：从身份证号中提取出生日期，格式为YYYY-MM-DD
    const birthDate = id.substring(6, 14);
    const year = parseInt(birthDate.substring(0, 4), 10);
    const month = parseInt(birthDate.substring(4, 6), 10);
    const day = parseInt(birthDate.substring(6, 8), 10);

    // 校验出生日期是否有效
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() + 1 !== month || date.getDate() !== day) {
        return false
    }

    // 校验校验码（最后一位）
    const checkCode = getCheckCode(id);
    if (checkCode !== id.charAt(17).toUpperCase()) {
        return false
    }

    return true
}

// 获取校验码
function getCheckCode(id) {
    const weight = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]; // 权重系数
    const validCheckCode = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2']; // 校验码

    let sum = 0;
    for (let i = 0; i < 17; i++) {
        sum += parseInt(id.charAt(i)) * weight[i];
    }
    const checkSum = sum % 11;
    return validCheckCode[checkSum];
}

export const truncateString=(str, maxLength = 60)=> {
    if(!str){
        return {truncatedStr:'',showTooltip: false}
    }
    let length = 0;
    let truncatedStr = '';
    let flag = false;
    for (let i = 0; i < str.length; i++) {
        const charCode = str.charCodeAt(i);
        // 判断是否为中文字符（基本中日韩统一表意文字范围）
        const isChinese = charCode >= 0x4e00 && charCode <= 0x9fff;
        
        // 如果加上当前字符后的长度不超过maxLength，则添加该字符
        if (length + (isChinese ? 2 : 1) <= maxLength) {
            truncatedStr += str[i];
            length += isChinese ? 2 : 1;
        } else {
            // 如果超过maxLength，则添加省略号并退出循环
            truncatedStr += '...';
            flag= true
            break;
        }
    }
    return {truncatedStr:truncatedStr,showTooltip:flag}
  }

  export const desensitizationName = (str) =>{
    if(!str){
        return ''
    }
    let pre =1,pro=0;
    if(str.length>2){
        pro=1
    }
    let result = '';
    if (str.length <= pre + pro) {
      result = str
    } else {
      result = str.substr(0, pre) + '*' + str.substr(str.length - pro)
    }
    return result;
  }
  export const desensitizationNo = (pre, pro, value) => {
    let renderValue = '';
    if(!value) return renderValue;
   
    if (value.length <= pre + pro) {
      renderValue = [...Array(value.length).keys()].map(item => item = '*').join('')
    } else {
      renderValue = value.substr(0, pre) + [...Array(value.length - pre - pro)].map(item => item = '*').join('') + value.substr(value.length - pro)
    }
    return renderValue;
  }
  
