<template>
    <div v-if="showDom" style="margin: 0 10px;">
        <!-- <div class='ruleBox' id='topSwitch'>
            <div class='itemTitle'>
                <span class='ruleName'>自动罚息减免</span>
                <span v-if="state.enableViewHistory" class='btnViewHistory' @click="viewHistoryClick()">查看操作记录</span> 
                <span class='itemRemark'><Icon type="Icon-Card-Help" style="font-size: 32px; color: #00A1E9"/> 所有的配置项可以进行拼接搭配，若不需要使用某项规则，为空或填写0</span>
            </div>       
            <div class='itemContent'>
                <span class='ruleLabel'>罚息自动减免：</span>                            
                <RadioGroup v-model:value="state.enable" @change="changeSwitcher($event)">
                    <Radio :value="sItem.code" v-for="sItem in state.statusList" :key="sItem.code">{{sItem.name}}</Radio>                                                
                </RadioGroup>
            </div>
        </div>  -->
        <div class="title">
            <span class='ruleLabel'> 策略名称配置 :</span>
            <Input type="text" v-model:value="state.cfgName" placeholder="请输入" class="txtValue" />
        </div>

        <div class='ruleBox' v-for="item in state.dataList" :key="item.ruleId">
            <div class='itemTitle'>
                <span class='ruleName'>{{item.ruleName}}</span>
                <span v-if="state.enableViewHistory" class='btnViewHistory' @click="viewHistoryClick(item.ruleId)">查看操作记录</span> 
                <span class='itemRemark'><Icon type="Icon-Card-Help" style="font-size: 32px; color: #00A1E9" /> {{item.remark}}</span>
            </div>               
            <div class='itemContent'>
                <span class='ruleLabel'> {{item.ruleLabel}} :</span>  
                <span> {{getContent1(item.ruleContent)}}</span>  
                <Select style="width:120px;border-radius:4px;margin:0 5px" @change="handleChangeComparison($event,item)" v-model:value="item.comparison" class='selComparison'>
                    <Select.Option v-for="cItem in  state.comparisonList" :key="cItem.code" :value="cItem.code">{{cItem.name }}</Select.Option> 
                </Select> 
                <Input type="text" @change="handleChange($event,item)" style="width:120px;border-radius:4px;margin:0 5px" v-model:value="item.value" placeholder="请输入" class="txtValue" />
                <span>{{ item.unit }}</span>     
                <span>{{getContent2(item.ruleContent)}}</span>  
            </div> 
        </div>
    </div>
</template>

<script setup lang="jsx">

import { Icon } from '@amix/components';
import { Select,Input, RadioGroup } from 'ant-design-vue';
import { validate } from '@amix/tools';
import { forEach } from '@amix/tools/src/utils';
import { nextTick } from 'vue';

const COMPONENT_NAME = 'RoEnaltyConfig';

const showDom=ref(true);

defineOptions({
    name: COMPONENT_NAME
})

let _this  = getCurrentInstance().proxy;

const props=defineProps({
    // 配置项集合
    dataList:{
        type:Array,
        required:true
    },
    // 比较的取值范围
    comparisonList:{
        type:Array,
        required:true
    },
    // 开关状态取值范围
    statusList:{
        type:Array,
        required:true
    },
    // 配置状态：是否开启Y：开启
    enable:{
        type:String,
        required:false,
        default:'Y'
    },       
    // 是否开启查看操作记录的入口
    enableViewHistory:{
        type:Boolean,
        default:false,
        required:false
    },
    // 查看操作记录
    viewHistoryClick:{
        type:Function
    },
    validateUserInput:{
        type:Function
    }
}); 
const state = reactive({...props, cfgName: ''})

const getContent1=(ruleContent)=>{
    const contentArr=ruleContent.split('{comparison}{value}{unit}');
    let result='';
    if(contentArr.length>=1){
        result+=contentArr[0];
    }
    return result;
}
const getContent2=(ruleContent)=>{
    const contentArr=ruleContent.split('{comparison}{value}{unit}');
    let result='';
    if(contentArr.length>=2){
        result+=contentArr[1];
    }
    return result;
}

const checkInput=(event,ruleName,ruleLabel)=>{
    const inputValue=$.trim(event.target.value);
    if(inputValue && !checkIsNumber(inputValue)){
         _this.$Message.error('【'+ruleName+'】-【'+ruleLabel+'】:请输入数字。');
         event.target.focus();
        return false;
    }
    return true;
}

const checkIsNumber=(val)=>{
    return /^\d+$/.test(val);
}
const validateInput=()=>{
    let msg='';
    state.dataList.map((item,idx)=>{
        if($.trim(item.value) && !checkIsNumber(item.value) ){
            msg+='【'+item.ruleName+'】-【'+item.ruleLabel+'】:请输入数字。\r\n';
        }
    })
    return msg;
}
const checkComparsion=(event,ruleName,ruleLabel)=>{
    
    if($.trim(event.target.value)===''){
        _this.$Message.error('请选择【'+ruleName+'】-【'+ruleLabel+'】的范围');
        event.target.focus();
        return false;
    }
    return true;
}

// 查看历史记录
const viewHistoryClick=(id)=>{ 
    props.viewHistoryClick(id);
} 

const createVHtml=()=>{
    return (<div>        
            <>
           {createConfigSwitchItem()}
            {                 
                state.dataList.map((item)=>                                               
                    createConfigItem(item)                
                )
            }
            </>
        </div>) 
}
// 配置项
const createConfigItem=(item)=>{
    const vConfigNode=(<div class='ruleBox'>
        <div class='itemTitle'>
            <span class='ruleName'>{item.ruleName}</span>
           {state.enableViewHistory? <span class='btnViewHistory' onClick={()=>viewHistoryClick(item.ruleId)}>查看操作记录</span>:''}
            <span class='itemRemark'><Icon type="Icon-Card-Help" style={{fontSize: '32px', color: '#00A1E9' }}/> {item.remark}</span>
        </div>               
        <div class='itemContent'>
            <span class='ruleLabel'>{item.ruleLabel}：</span>  
            <span> {getContent1(item.ruleContent)}</span>  
            <Select style={{width:'120px',borderRadius:'4px',margin:'0 5px'}} onChange={(e)=>{handleChangeComparison(e,item)}}  defaultValue={item.comparison} class='selComparison'>
                {
                    state.comparisonList.map(cItem=>
                    <Select.Option key={cItem.code} value={cItem.code} >{cItem.name }</Select.Option> 
                    )
                }                    
            </Select> 
            <Input type="text" onChange={(e)=>{handleChange(e,item)}} style={{width:'120px',borderRadius:'4px',margin:'0 5px'}}   defaultValue={item.value} placeholder="请输入" class="txtValue" />
            <span> { item.unit }</span>     
            <span>{getContent2(item.ruleContent)}</span>  
        </div> 
        </div>   
    )
    return vConfigNode
} 
// 顶部开关配置项
const createConfigSwitchItem=()=>{  

    const vConfigNodeTop=(<div class='ruleBox' id='topSwitch'>
                            <div class='itemTitle'>
                                <span class='ruleName'>自动罚息减免</span>
                               {state.enableViewHistory? <span class='btnViewHistory' onClick={()=>viewHistoryClick()}>查看操作记录</span>:''}
                                <span class='itemRemark'><Icon type="Icon-Card-Help" style={{fontSize: '32px', color: '#00A1E9' }}/> 所有的配置项可以进行拼接搭配，若不需要使用某项规则，为空或填写0</span>
                            </div>               
                            <div class='itemContent'>
                                <span class='ruleLabel'>罚息自动减免：</span>                            
                                <RadioGroup value={state.enable} onChange={(e)=>{changeSwitcher(e)}}>
                                    {
                                        state.statusList.map(sItem=>
                                            <Radio value={sItem.code}>{sItem.name}</Radio>
                                        )
                                    }                              
                                </RadioGroup>
                            </div> 
                    </div>   
                )
    return vConfigNodeTop
}

const handleChange = (e,item) => {
    nextTick(()=>{
        state.dataList.forEach((info,idx)=>{
            if(info.ruleId === item.ruleId){
                info.value=e.currentTarget.value.trim();
            }
        })
    })
}

const handleChangeComparison=(e,item)=>{
    nextTick(()=>{
        state.dataList.forEach((info,idx)=>{
            if(info.ruleId === item.ruleId){
                info.comparison=e;
            }
        })
    })
}
 
const changeSwitcher=(e)=>{
    const v=e.target.value.trim();
    state.enable=v;    
}

const renderConfig=()=>{ 
    return createVHtml();
}

const getInfo=()=>{
    return state;
}

defineExpose(
    {
        getInfo, 
        validateInput,
        state,
        showDom
    }
)
</script>
<style lang="less">
   .ruleBox{
    border: 1px solid #bdc4cf;
    border-radius: 4px;
    padding: 6px 0px;
    margin-bottom: 24px;
    .itemTitle{
        display: flex;
        justify-content:space-between;
        
        align-items: center;
        line-height: 30px;
        
        border-bottom: 1px solid #bdc4cf;
        padding:0 12px 6px;

        .ruleName{font-weight: bold; font-size: 16px;}

        .btnViewHistory{color:#00A1E9; text-decoration: underline;}

        .itemRemark{
            display: flex;
            line-height: 32px;
        }
    }

    .itemContent{
        padding: 12px 12px;
        .ruleLabel{
            // color: #bdc4cf;
            font-weight: bold;
            font-size: 13px;
        }

        .selComparison{
            width: 120px !important;
            border-radius:4px;
            margin:0 5px;
        }

        .ant-input.txtValue{
            width: 120px !important;
            border-radius:4px;
            margin:0 5px;
            padding: 5.5px 4px !important;
        }
    }
  }
  .title {
    padding: 0 12px 20px;
    .ruleLabel{
        font-weight: bold;
        font-size: 16px;
    }
    .ant-input.txtValue{
        width: 180px !important;
        border-radius:4px;
        margin:0 5px;
        padding: 5.5px 4px !important;
    }
  }
</style>
