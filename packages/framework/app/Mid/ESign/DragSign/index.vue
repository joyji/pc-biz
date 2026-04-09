<template>
    <component :is="renderPage"/>
</template>

<script setup lang="jsx">
import { ref, onMounted, nextTick } from 'vue';
import axios from 'axios'
import {cache,utils} from '@amix/tools'
import { DragSign } from '@amix/components' 
import config from '@/lib/config'
import { reactive, useAttrs } from 'vue';
  
import { useRoute } from 'vue-router';

const route=useRoute();
console.log(route.query,'query')
console.log(route.params,'params')
const _search=JSON.parse(decodeURIComponent(atob(window.location.hash.split('?')[1])));
const info=reactive({
    ..._search
})

let _this  = getCurrentInstance().proxy;
const attrs=useAttrs()

// const props=defineProps({
//     info:{
//         type:Object
//     }
// })

_this.__id=utils.parseUrl();//flexTab的Id

// 异步请求数据
const getDocSignData=async(requestUrl,callback) =>{       
    await _this.$rest.get(`${requestUrl}/${info.contractDocumentId}`, {},{},info.context)
    .then(res => {
        if (res) {
            let docSignData = res.data;
            callback && callback(docSignData)
        } else {
            _this.$Message.error(langData.base.appframe.common.saveFailed)
            return null;
        }
    })
    .catch(error => {
        // 处理异常
    })
}

const renderPage=ref(null);

/**
 * diy合同文件
 */
const initCustFile = async () => {
 try {
    let requestUrl='/esign/getDocSignatory';
    await getDocSignData(requestUrl,(data)=>{
        const pdfUrl=_this.$rest.getRequestURL(`/esign/download/${info.baseFileId}`,false,info.context);

        const pdfInfo=reactive( {
            pdfUrl:pdfUrl,//文档流的值
            roleList:[],//角色-主体列表
            isView:info.isView,//是否只读
            posBean:[],//签章位置信息列表
        });

        if (!data || data.length==0) {
            _this.$Message.error('未配置签约主体！');
            renderPage.value=null;
            return;
        }      
        data.forEach((roleInfo,roleIndex) => {   

            const {signerAs,signerName,contractDocSignatoryId,signPointType}=roleInfo;
            //自定义上传，signType 全部重置为0【自定义上传的文件，如果是出租人，数据库里面的signType是1，此处全部重置为0。因为signType=1时，组件里面按照【模板合同-单页签】的逻辑落章（绝对定位），而自定义上传是用户手动拖拽，不能走绝对定位逻辑】
            let signType = 0;           

            //组装签约主体信息              
            const role={signerAs,signerName,contractDocSignatoryId, signerConfig:[],signPointType,signType};
            //签约主体对应的签章位置信息，位置默认都是空
            role.signerConfig=[{signPointType,offsetX:null,offsetY:null}];
            pdfInfo.roleList.push(role);

            //组装签章位置信息，放入pdfInfo.posBean
            if(roleInfo.stampList && roleInfo.stampList.length>0){
                roleInfo.stampList.forEach(stamp=>{
                    let bean={offsetX:stamp.offsetX,offsetY:stamp.offsetY,signerAs,signerName,posPage:stamp.page,contractDocSignatoryId,stampType:roleInfo.signPointType,signType,signPointType,roleIndex:roleIndex};
                    pdfInfo.posBean.push(bean);

                    if(stamp.isAddDate=='Y'){//有时间戳，组装时间戳数据
                        let dateBean={offsetX:stamp.dateOffsetX,offsetY:stamp.dateOffsetY,signerAs,signerName,posPage:stamp.datePage,contractDocSignatoryId,stampType:roleInfo.signPointType,signType,signPointType:'date',roleIndex:roleIndex};
                        pdfInfo.posBean.push(dateBean);
                    }
                })
            }
        });
        console.log('info:',info)
        console.log('pdfInfo:',pdfInfo)
        //根据异步请求返回的页面组件名字，设置 renderPage 的值
        renderPage.value= <div>
            <DragSign preId={attrs.param.__id} custUpload={info.custUpload} context={'mid'} key={info.contractDocumentId} pdfUrl={pdfInfo.pdfUrl} roleList={pdfInfo.roleList} isView={pdfInfo.isView} posBean={pdfInfo.posBean} contractDocumentId={info.contractDocumentId}></DragSign>
        </div>  
    });
    
  } catch (error) {
    console.error('Error fetching page component:', error);
  }
}

/**
 * 根据合同文本,生成的文件【 //0-不限(需用户手动拖拽印章完成签署，自动签署不支持)、1-单页签、2-多页签、3-骑缝章（新小微系统不涉及）、4 关键字签】
 */
const initTemplateFile = async () => {
    let requestUrl='/contractIssue/getDocSignatory';
    await getDocSignData(requestUrl,(data)=>{
        const pdfUrl=info.pdfUrl;

        const pdfInfo=reactive( {
            pdfUrl:pdfUrl,//文档流的值
            roleList:[],//角色-主体列表
            isView:info.isView,//是否只读
            posBean:[],//签章位置信息列表
        });

        if (!data || data.length==0) {
            _this.$Message.error('未配置签约主体！');
            renderPage.value=null;
            return;
        }      
        data.forEach((roleInfo,roleIndex) => {   
            const {signerAs,signerName,contractDocSignatoryId,signPointType}=roleInfo;
            //组装签约主体信息              
            const role={signerAs,signerName,contractDocSignatoryId, signerConfig:[],signPointType};
            //签约主体对应的签章位置信息，位置默认都是空
            role.signerConfig=[{signPointType,offsetX:null,offsetY:null}];
            pdfInfo.roleList.push(role);

            //组装签章位置信息，放入pdfInfo.posBean
            if(roleInfo.stampList && roleInfo.stampList.length>0){
                roleInfo.stampList.forEach(stamp=>{                    
                    let signType =stamp.signType;    
                    let bean={offsetX:stamp.offsetX,offsetY:stamp.offsetY,signerAs,signerName,posPage:stamp.page,contractDocSignatoryId,stampType:roleInfo.signPointType,signType,signPointType,keyword:stamp.keyword,roleIndex:roleIndex};                    
                    pdfInfo.posBean.push(bean);

                    if(stamp.isAddDate=='Y'){//有时间戳，组装时间戳数据
                        let dateBean={offsetX:stamp.dateOffsetX,offsetY:stamp.dateOffsetY,signerAs,signerName,posPage:stamp.datePage,contractDocSignatoryId,stampType:roleInfo.signPointType,signType,signPointType:'date',dateKeyword:stamp.dateKeyword,roleIndex:roleIndex};                        
                        pdfInfo.posBean.push(dateBean);
                    }
                })
            }
        }); 
        console.log('pdfInfo:',pdfInfo)
        //根据异步请求返回的页面组件名字，设置 renderPage 的值
        renderPage.value= <div>
            <DragSign reWriteMode={info.reWriteMode} custUpload={info.custUpload} context={'mid'} key={info.contractDocumentId} pdfUrl={pdfInfo.pdfUrl} roleList={pdfInfo.roleList} isView={pdfInfo.isView} posBean={pdfInfo.posBean} contractDocumentId={info.contractDocumentId}></DragSign>
        </div>  
    });
}


// 在组件挂载后，发起异步请求并更新 renderPage 的值
onMounted(() => {
    if(info.custUpload=='Y'){
        initCustFile();
    }else if(info.custUpload=='N'){
        initTemplateFile()
    } 
});

//根据签章位置类型，设置在页面将要展示的签章的类型【法定代表人签字 和 签约人签字，都展示 签名位置。企业签章，展示签章位置。】
const getBeanType = (beanPointType) => {
    let _beanPointType='';
    switch (beanPointType) {
        case 'ORGANIZE':
        _beanPointType='company';
            break;
        case 'PERSON':
        case 'LEGAL':         
        _beanPointType='person';
            break;            
        default:
        _beanPointType='person';
            break;
    }
    return _beanPointType;
}


</script>
 <style lang="less">
@import './../../../../src/style/index.less';
</style>