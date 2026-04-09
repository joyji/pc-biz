<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable,AutoTooltip,Icon} from '@amix/components';
import FollowMattersOverDueList from './FollowMattersOverDueList.vue'
import {onUnmounted, reactive} from "vue";
import { useAppStore } from '@/stores/app'
const store = useAppStore()
const activeTabId = store.activeTabId

const state = reactive({
  tooltip : null
})

const getTooltip = () =>{
  _this.$rest.post('/follow/getTooltip').then(r => {
    if(r.code === '00000000'){
      state.tooltip = r.data;
      insThis.volist.addTemplate([<AutoTooltip title={state.tooltip} overlayStyle={{whiteSpace:'pre-wrap'}}> <span style={{paddingLeft:'10px', color: '#0F56D5'}}><Icon type="Icon-Message-Doubt-1-Medium"/>控管规则 </span></AutoTooltip>])
    }
  })
}

const props = defineProps({
  acceptEquipId: String,
  closeSelf:Function
})
const _this = getCurrentInstance().proxy;
let insThis = {};

const formReady = (volist) => {
  insThis.volist = volist;
  insThis.volist.addButton([{
    name: '导出',
    type: 'primary',
    permissionCode:'B269',
    onClick: exportList
  },{
    name: '超期明细',
    type: 'primary',
    permissionCode:'B542',
    selectBindTip: '至少选择一条数据',
    selectBind: rows => choseOne(rows),
    onClick: openDetail
  }]);


  insThis.volist.addTemplate([<div>以下内容统计起租合同金额，单位：万元</div>])
  getTooltip()
  // insThis.volist.setColFixed(["region","userName"], "left");
  //自定义管控率列表的每一列的宽度和表头换行
 insThis.volist.setColumns(insThis.volist.getColumns().map(item => {
   
    switch (item.key) {
      case 'region':
        return {
          ...item,width:'100px', fixed:"left",title: <div class='center'>{item.title}</div>
      }
       case 'userName':
         return {
           ...item,width:'44px', fixed:"left",title: <div class='center'>{item.title}</div>
       }
       //未验收控管率 c/(a+b)
      case 'unReceivedRate':
        return {
          ...item,width:'76px', title: <div class='center'>未验收控管<br />率 c/(a+b)</div>
        }
      //未验收控管配置
      case 'unReceivedRateSystem':
        return {
          ...item, title: <div class='center'>未验收控<br />管配置</div>
        }
      //未开票控管率 d/(a+e)
      case 'unInvoiceRate':
          return {
            ...item,width:'76px', title: <div class='center'>未开票控管<br />率 d/(a+e)</div>
          }
      //未开票控管配置
      case 'unInvoiceRateSystem':
          return {
            ...item, title: <div class='center'>未开票控<br />管配置</div>
          }
      case 'isControl':
      //是否控管
        return {
            ...item,width:'26px',title: <div class='center'>是否<br />控管</div>
          } 

      //直租a-近6月内
        case 'directAmt':
          return {
            ...item, title: <div class='center'>直租a-<br />近6月内</div>
          }
      //形回b-近6月内 
      case 'formalLeaseAmt':
          return {
            ...item, title: <div class='center'>形回b-<br />近6月内</div>
          }
        //形回有票e-近6月内
      case 'formalLeaseInvoice': 
        return {
            ...item,width:'76px',title: <div class='center'>形回有票e<br />-近6月内</div>
        }
        //未验收超期c 
        case 'unReceivedContractAmt':
          return {
            ...item, title: <div class='center'>未验收<br />超期c</div>
          }
      //未验收超期合同数（个）             
      case 'unReceivedContractTotal':
        return {
            ...item,width:'76px',title: <div class='center'>未验收超期<br />合同数(个)</div>
          }

      //未开票超期d
      case 'unInvoiceContractAmt':
          return {
            ...item,title: <div class='center'>未开票<br />超期d
              </div>
          }
      //未开票超期合同数（个）
      case 'unInvoiceContractTotal':
        return {
            ...item,width:'76px',title: <div class='center'>未开票超期<br/>合同数(个)</div>
        }
      //角色
      case 'roleName':
        return {
            ...item,title: <div class='center'>{item.title}</div>
        } 
      //权限状态
      case 'isPre':
        return {
            ...item,width:'30px',title: <div class='center'>权限<br />状态</div>
        }
      default:
        return item
    }
   
  })) 

  // insThis.volist.setColumnWidth(['userName','isControl'],'40px')
  // insThis.volist.setColumnWidth(['unReceivedContractAmt','unInvoiceContractAmt'],'46px')
  // insThis.volist.setColumnWidth(['directAmt','formalLeaseAmt','unReceivedContractAmt','unInvoiceContractAmt'],'48px')
  // insThis.volist.setColumnWidth(['unReceivedRate','unReceivedRateSystem','formalLeaseInvoice','unReceivedContractTotal','unInvoiceContractTotal'],'60px')
 
  
}
const dataReady = (volist) =>{
  insThis.volist = volist;

  insThis.volist.getData().map(item=>{
    let cols = []
    if(item.unReceivedRate){
      //item.unReceivedRate 值为 含%的字符串，转为数字然后除100，再与item.unReceivedRateSystem
      let unReceivedRateValue=parseFloat(item.unReceivedRate.replace("%").trim());
      unReceivedRateValue=unReceivedRateValue?(unReceivedRateValue/100):null;

      if(unReceivedRateValue && unReceivedRateValue > item.unReceivedRateSystem){
        cols.push('unReceivedRate')
      }
    }
    if(item.unInvoiceRate){
      let unInvoiceRateValue=parseFloat(item.unInvoiceRate.replace("%").trim());
      unInvoiceRateValue=unInvoiceRateValue?(unInvoiceRateValue/100):null;
      
      if(unInvoiceRateValue && unInvoiceRateValue > item.unInvoiceRateSystem){
        cols.push('unInvoiceRate')
      }
    }

    if (item.ifUnreceivedContractRisk === 'Y'){
      cols.push('unReceivedContractTotal')
    }

    if (item.ifUninvoiceContractRisk === 'Y'){
      cols.push('unInvoiceContractTotal')
    }

    if(cols.length>0){
      insThis.volist.setCellsStyle(item, cols, {background:'#FFECE8'});
    }
  }) 
}
const exportList = (record) => {
  insThis.volist.exportExcel(true, '额度管控_' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx');
}





const openDetail = () =>{
  let row = insThis.volist.getSelectedRow();

  if (row.userName){
    _this.$flexTabs.open(row.userName+'-验收/发票超期明细', 'After/Follow/FollowMattersOverDueList', {
      userId: row.userId
    });
  }else {
    _this.$flexTabs.open(row.region+'-验收/发票超期明细', 'After/Follow/FollowMattersOverDueList', {
      orgCode: row.orgCode
    });
  }


}

const choseOne = (rows) => {
  return rows.length != 1;
}

const render = () => {
  return <DataTable
      dataFormId="follow-ControlRateList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{acceptEquipId: props.acceptEquipId}}
      autoScroll={true}
      // scroll={{y:800}}
      enableTotal
      resizable={false}
      majorKey={'id'}
  />;
}
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

</script>
<style lang='less' scoped>
:deep(.center){
  text-align: center !important;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
