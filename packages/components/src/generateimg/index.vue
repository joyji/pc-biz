<template>
    <div :class="[isAddPadding?'posterContainer downloadPadding':'posterContainer']" id="posterContainer">       
        <div v-if="isAddPadding" clsss="customTitle" style="font-size: 18px; font-weight: bold; display: block; text-align: center; padding: 12px 0px 0px;">投放明细</div>
        <div class="posterContent">
            <div class="item">
                <span class="txt">业务合同编号</span>
                <span class="val">{{ state.info.contractNum }}</span>
            </div>
          <div class="item">
            <span class="txt">合同金额</span>
            <span class="val">{{  state.info.contractAmt }}</span>
          </div>
          <div class="item">
            <span class="txt">承租人名称</span>
            <span class="val">{{  state.info.custName }}</span>
          </div>
            <div class="item">
                <span class="txt">款项名称</span>
                <span class="val">{{  state.info.itemName }}</span>
            </div>
            <div class="item">
                <span class="txt">投放申请⽇期</span>
                <span class="val">{{  state.info.applyDeliveryDate }}</span>
            </div>
            <div class="item">
                <span class="txt">投放⾦额</span>
                <span class="val">{{ getThousands(state.info.deliveryAmount )}}</span>
            </div>
            <div class="item">
                <span class="txt">结算⽅式</span>
                <span class="val">{{  state.info.payMode }}</span>
            </div>
            <div class="item">
                <span class="txt">收款银⾏</span>
                <span class="val">{{ state.info.receiveBank }}</span>
            </div>
            <div class="item">
                <span class="txt">收款⼈账户</span>
                <span class="val">{{  state.info.receiveAccount }}</span>
            </div>
            <div class="item">
                <span class="txt">收款⼈账号</span>
                <span class="val">{{state.info.receiveAccountNo}}</span>
            </div>
            <div class="item">
                <span class="txt">付款⼈银⾏</span>
                <span class="val">{{state.info.paymentBank}}</span>
            </div>
            <div class="item">
                <span class="txt">付款⼈账户</span>
                <span class="val">{{state.info.paymentAccount}}</span>
            </div>
            <div class="item">
                <span class="txt">付款⼈账号</span>
                <span class="val">{{state.info.paymentAccountNo}}</span>
            </div>
            <div class="item">
                <span class="txt">备注</span>
                <span class="val">{{state.info.remark}}</span>
            </div>
            <div class="qrCode">
                <img :src="getQRCodeImg(state.info.type)"  />
                <div class="imgDesc">扫码发现更多</div>
            </div>
            <div class="deliveryStatus">
                <img :src="getStatusImg(state.info.deliveryStatus)">
            </div>
           
        </div>
        <div class="desc">
            <div class="descTitle">温馨提示:</div>
            <div class="descContent">
                {{state.info.gentleReminder}} 
            </div>
        </div>
    </div>    
</template>

<script setup>
// addScript
import { bignum } from "@amix/tools";
import html2canvas from 'html2canvas';//引入画图依赖的组件
 

import { nextTick } from 'vue';
import chengzuren from './style/chengzuren.jpg';
import gongyingshang from './style/gongyingshang.jpg';
import chengzurenprod from './style/chengzurenprod.jpg';
import gongyingshangprod from './style/gongyingshangprod.jpg';

import doneImg from './style/done.png';
import todoImg from './style/todo.png';
import { addScript } from "@amix/tools/src/utils";

const COMPONENT_NAME = 'RoGenerateImg'

defineOptions({
    name: COMPONENT_NAME
})
//动态生成图片组件
const  _this  = getCurrentInstance().proxy;
const props=defineProps({
    //实体对象
    info:{
        type:Object,
    },
    supportDownload:{
        type:Boolean
    }
}); 
const state = reactive({
    ...props,
})
const isAddPadding=ref(false);//是否增加间距,生成图片之前,需要增加间距
//根据设备款的支付对象是承租人还是供应商，跳转到对应的小程序的首页【1:使用承租人二维码，2:使用供应商二维码】
const getQRCodeImg=(type)=>{  
    if (process.env.NODE_ENV == 'production') {
        let env = process.env.INJECT.vueAppEnv
        //线上生产环境
        if (env === 'prod') {
            if (type == 1) {
                return chengzurenprod
            }
            else {
                return gongyingshangprod
            }
        }
        //线上测试环境
    if(type==1){
        return chengzuren
    }
    else{
        return gongyingshang
    }
}else{
    //本地
    if(type==1){
        return chengzuren
    }
    else{
        return gongyingshang
    }
}
}

const getStatusImg=(status)=>{
    if(status==1){
        return doneImg
    }
    else{
        return todoImg
    }
}
const getThousands = (num) => {
  return bignum.thousands(num);
};


/** html转base64 */
const downloadImg = () => {
    isAddPadding.value=true;
    // _this.$openLoading();
    state.isLoading=true;
    nextTick(()=>{
        html2canvas(document.querySelector("#posterContainer"),{useCORS: true}).then((canvas) => {
            let hasError=false;
            try {
                downloadBase64(canvas.toDataURL(), "投放明细-"+state.info.contractNum);
            } catch (error) {
                hasError=true;
                console.log('下载图片失败:'+JSON.stringify(error));
            }finally{
                isAddPadding.value=false;
                // _this.$closeLoading()
                state.isLoading=false;
            }
            if(!hasError){
                _this.$Message.success('图片下载成功!');
            }else{
                _this.$Message.error('图片下载失败!');
            }
           
        });
    })
};
/** 下载图片 */
const downloadBase64 =  (dataUrl,fileName='download',fileExtension = "png") => {    
  // 将 base64 字符串转换为 Blob 对象
  const byteCharacters = atob(dataUrl.split(',')[1])
  const byteArrays = []
  for (let offset = 0; offset < byteCharacters.length; offset += 10240) {
    const slice = byteCharacters.slice(offset, offset + 10240)
    const byteNumbers = new Array(slice.length)
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i)
    }
    const byteArray = new Uint8Array(byteNumbers)
    byteArrays.push(byteArray)
  }
  const blob = new Blob(byteArrays, { type: 'application/octet-stream' })
  const blobUrl = URL.createObjectURL(blob)
  const creatDom = document.createElement('a')
  document.body.appendChild(creatDom)
  creatDom.href = blobUrl
  creatDom.download = `${fileName}.${fileExtension}`;
  creatDom.click()
  document.body.removeChild(creatDom)
  URL.revokeObjectURL(blobUrl)  
}

defineExpose(
    {
        downloadImg
    }
)
</script>
<style lang="less" scoped> 
   .posterContainer{       
        .posterContent{          
            padding: 8px 24px;     
            position: relative;      
            .item{
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                font-size: 13px;            
                line-height: 25px;

                .txt{
                    color: #999;   
                    width: 90px;
                    min-width: 120px;             
                }
                .val{
                    word-break: break-all;
                    color: #111;
                }
            }                        
        }

        .qrCode{
            text-align: center;
            padding-top: 12px;
            img{
                width: 100px;
                height: 100px;
                border: 1px solid #ECECEC;
                border-radius: 4px;
                text-align: center;
                margin: 6px 0;
            }
            .imgDesc{
                color: #666;
                font-size: 13px;
            }
        }
        .deliveryStatus{
            text-align: center;
            text-align: center;
            position: absolute;
            top: 20px;
            right:5px;
            img{
                width: 150px;
                height: 150px;
                border:none;
                text-align: center;
                opacity: 0.65;
            }
        }
        

        .desc{
            background-color: #F7F8FA;;
            padding: 12px;
            border-radius: 4px;
            margin: 12px 0;
            .descTitle,.descContent{
                color: #999;           
            }
        }

      
   }
   .downloadPadding{padding:0 6px 22px !important;min-height: 700px;}
</style>