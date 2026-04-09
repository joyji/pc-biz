<template>
    <div class="pnlSignerList">        
        <div class="borderBox" v-for="(item,idx) in state.dataList" :key="idx">
            <div class="signerBox">
                <div class="subTitle">
                    <div class="left">
                        <div class="userInfo">
                            <span class="userName">{{item.signerName||'-'}}</span>
                            <span class="roleTag">{{getSignerAsText(item.signerAs)}}</span>
                            <span :class="['realTag',item.certStatus == 'Y' ? 'authed' : 'unauth']">{{item.certStatus == 'Y' ? '已认证' : '未认证'}}</span>
                        </div>
                        <div class="code">{{item.signerIdentity||'-'}}</div>					
                    </div>
                    <div class="mid">								
                        <div class="photo"></div>	
                        <div>
                            <div>签约人：{{item.receiverName||'-'  }}</div>
                            <div>{{ formatPhone(item.receiverContact) }}</div>
                        </div>	
                        <div :class="[item.signStatus=='Y'?'completed':'unCompleted']"></div>							
                    </div>
                    <div class="right" style="display:none;">												
                    </div>
                </div>
                <div class="subItem">
                    <div class="contentText">
                        <div class="fileItem" v-for="(file,fidx) in item.fileInfoList">
                            <div class="top">
                                <span class="file" @click="previewPDF(file.fileId,file.fileName)">{{ file.fileName||'-' }}</span>
                            </div>
                            <div class="bottom">
                                <div>
                                    <span class="date">{{file.createdTime}}</span>由
                                    <span class="upladBy">{{file.createdBy||'-'}}</span>创建
                                    <span class="order">线上第<span>{{file.signOrder}}</span>批</span>
                                </div>							
                                <div v-if="file.signStatus=='Y'">
                                    <span class="order">{{file.signTime||'-'}}&nbsp;签署完成</span>
                                </div>            
                            </div>
                        </div>
                    </div>				
                </div>			
            </div>
        </div> 
        <div v-if="state.dataList.length===0" style="text-align: center;">暂无数据</div>   
    </div>
</template>

<script lang="jsx" setup>
// 签署方视角列表组件
 
import config from '@/lib/config'
import { Message } from '../../components';

const COMPONENT_NAME = 'RoSignerList'

defineOptions({
    name: COMPONENT_NAME
})

const  _this  = getCurrentInstance().proxy;
const attrs = useAttrs()

const props = defineProps({
    //签署方视角列表数据源
    dataList:{
        type:Array,
        require:true
    },
    //签署方字典数据
    signerAsDic:{
        type:Array,
        require:true
    },
    //预览合同文件
    previewPDF:{
        type:Function
    }
})
  
const state = reactive({...props})

//根据code 获取对应中文
const getSignerAsText = (signAs) => {
    let signerAsText='';
    if(state.signerAsDic && state.signerAsDic.length>0)
    {
        const signAsInfoArr=state.signerAsDic.filter(it=>it.code==signAs);
        const signAsInfo=signAsInfoArr && signAsInfoArr.length>0?signAsInfoArr[0]:null;
        signerAsText=signAsInfo?.name;
    }
    return signerAsText||'-'
}


//预览文件
const previewPDF = (fileId,fileName) => {
  _this.$previewDocument({fileId:fileId,fileName:fileName});
}

const formatPhone = (phone) => {  
if(phone && phone.length>7){
    return phone.substr(0,3)+"****"+phone.substr(phone.length-4,4);
}
return "";
}  
</script>
  
  <style lang="less">
  /* 签署方列表样式 */
.pnlSignerList{width: 100%;}
.pnlSignerList .borderBox{padding: 12px;}
.pnlSignerList .signerBox{background: #FFFFFF;border: 1px solid #ccc;border-radius: 4px;padding: 12px;}

.pnlSignerList .signerBox .subTitle{display: flex;justify-content: space-between;width: 100%; border-bottom: 1px solid #ccc;padding-bottom: 8px;}
.pnlSignerList .signerBox .subTitle .left{width: 36%;}
.pnlSignerList .signerBox .subTitle .role{padding-left:16px;font-size: 18px;color: rgba(0,0,0,0.85);font-weight: 400;}
.pnlSignerList .signerBox .subTitle .user{font-size: 18px;color: rgba(0,0,0,0.85);font-weight: 400;}
.pnlSignerList .signerBox .subTitle .code{font-size: 12px;color: #ACB0BB;font-weight: 400;}
.pnlSignerList .signerBox .copyLink{font-size: 12px;color: #227cc8;text-align: right;font-weight: 400;padding-right: 16px;cursor: pointer;border: none;background: #fff;}

.pnlSignerList .signerBox .subTitle .userInfo .userName{font-size: 15px;color: rgba(0,0,0,0.85);font-weight: 400;padding-right: 9px;}
.pnlSignerList .signerBox .subTitle .userInfo .roleTag{font-size: 12px;color: #3261FF;font-weight: 400;border-radius: 2px;background: rgba(50, 97, 255,0.12);padding: 3px 8px;margin-right: 6px;}
.pnlSignerList .signerBox .subTitle .userInfo .realTag{font-size: 12px;font-weight: 400;border-radius: 11px;padding: 3px 8px;}
.pnlSignerList .signerBox .subTitle .mid{position: relative; display: flex;font-size: 13px;color: #6F7686;font-weight: 400;align-items: center;padding-right: 100px;width: 310px;}
.pnlSignerList .signerBox .subTitle .photo{background:url(./style/person.png) no-repeat;background-size: 16px 16px;display: block;width: 20px;height: 38px;}
.pnlSignerList .signerBox .subTitle .completed{background:url(./style/completed.png) no-repeat center center;background-size: 80px;position: absolute;
    right: 130px;top: -20px;width: 80px; height: 80px;}
.pnlSignerList .signerBox .subTitle .unCompleted{background:url(./style/uncomplete.png) no-repeat center center;background-size: 80px;position: absolute;
    right: 130px;top: -20px;width: 80px; height: 80px}
.pnlSignerList .signerBox .subTitle .authed{background:#3AC564 !important;color:#fff;}
.pnlSignerList .signerBox .subTitle .unauth{background:#ACB0BB !important;color:#fff;}


.pnlSignerList .signerBox .subItem{display: flex;justify-content:space-between;width: 100%;}
.pnlSignerList .signerBox .subItem .contentText{width: 100%;padding-left: 16px;}
.pnlSignerList .signerBox .subItem .fileItem{border-bottom: 1px solid #D6D9E0;}
.pnlSignerList .signerBox .subItem .fileItem:last-child{border: none;}
.pnlSignerList .signerBox .subItem .top{font-size: 12px;color: #262626;font-weight: 400;padding-top: 10px;position: relative;display: flex;justify-content: space-between;}
.pnlSignerList .signerBox .subItem .top .file{color: #227cc8;cursor: pointer;}
.pnlSignerList .signerBox .subItem .top:before {content: '.';position: absolute;top: 22%;left: -10px;color:#227cc8;font-weight: bold;}
.pnlSignerList .signerBox .subItem .bottom{font-size: 12px;color: #ACB0BB;font-weight: 400;padding-bottom: 8px;display: flex;justify-content: space-between;}
.pnlSignerList .signerBox .subItem .bottom .date{padding-right: 2px;}
.pnlSignerList .signerBox .subItem .bottom .order{padding-left: 45px;}
  </style>
  