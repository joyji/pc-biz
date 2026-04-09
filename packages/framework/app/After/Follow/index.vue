<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable, Upload, Button, HeaderStatis, openModal, Modal} from '@amix/components';
import {QRCode} from "ant-design-vue";
import FollowMattersChangeApplyInfo from "./FollowMattersChangeApplyInfo.vue";
import FollowMattersHistoryList from "./FollowMattersHistoryList.vue";
import ControlRateList from './ControlRateList.vue';
import FollowTermConfigList from './FollowTermConfigList.vue';
import FollowTermInfo from "./FollowTermInfo.vue";
import SelectFollowType from "./SelectFollowType.vue";
import { onUnmounted } from 'vue';
import { useAppStore } from '@/stores/app'
const store = useAppStore()
const activeTabId = store.activeTabId

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
let insThis={};
insThis.contractNoFunction = {
  code: "contractNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickContractNo(record)}>{text}</a>
    )
  }
}

const formReady = (volist) => {
  insThis.volist = volist;
  insThis.volist.addButton([{
    name: '发起事项跟踪',
    type: 'primary',
    permissionCode:'B116',
    onClick: followMattersApply
  },{
    name: '批量许可证跟进',
    type: 'primary',
    permissionCode:'B540',
    onClick: followLicensesApply
  },{
    name: '控管率查询',
    type: 'primary',
    permissionCode:'B117',
    onClick: queryControlRateList
  },{
    name: '跟踪期限设置',
    type: 'primary',
    permissionCode:'B428',
    onClick: followTermConfig
  },{
    name: '修改',
    type: 'primary',
    permissionCode:'B121',
    onClick: followMattersChange
  },{
    name: '导出',
    type: 'secondary',
    permissionCode:'B118',
    onClick: exportList
  }]);
  insThis.volist.addTemplate([
    <Upload
        name='导入'
        action={'/follow/uploadFollowList'}
        permissionCode={'B119'}
        onChange={callback}
    />
  ])
  insThis.volist.addButton([{
    name: '生成二维码',
    type: 'secondary',
    permissionCode:'B120',
    onClick: generateQRCode
  },{
    name: '历史记录',
    type: 'secondary',
    permissionCode:'B122',
    onClick: followMattersHistory
  },{
    name: '查看跟踪期限',
    type: 'secondary',
    permissionCode:'B123',
    onClick: queryFollowTerm
  }]);
  insThis.volist.setColumnTemplate(insThis.contractNoFunction.code, insThis.contractNoFunction.cb);

  insThis.volist.setColumnWidth('brandName','180px');
  insThis.volist.setColFixed(["contractNo","custName"], "left");
}

const clickContractNo = (record) => {
  _this.$rest
      .get("/contract/verifyContractStage", {
        contractId: record.contractId
      },undefined,"after")
      .then((res) => {
        const data = res.data;
        _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
          contractApplyId: data.contractApplyId,
          contractStage: data.contractStage,
          contractId: data.contractId,
          supplierId: data.supplierId,
          projManageId: data.projManageId,
          custName: data.custName,
          projNo: data.projNo,
          contractNo: data.contractNo,
          custId: data.custId,
        });

      })
      .catch((error) => {
        // 处理异常
        console.error(error)
        _this.$Message.error(error.message)
      });
}

const callback = (status, ret) => {
  if (status === 'done') {
    if (ret.response.length > 0){
      Modal.warning({
        title:'导入失败',
        content:<div style={{ whiteSpace: 'pre-wrap' }}>{ret.response}</div>,
        width: '600px',
        onOk: () => { }
      })
    }else {
      _this.$Message.success('导入成功')
    }
    insThis.volist.refresh()
  } else if (status === 'error'){
    Modal.warning({
      title:'导入失败',
      content:<div style={{ whiteSpace: 'pre-wrap' }}>{ret?.error?.message}</div>,
      width: '600px',
      onOk: () => { }
    })
  }
}

const exportList = () => {
  insThis.volist.exportExcel(true, '跟踪事项信息管理表_' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx',undefined, 'ASYNC',undefined,'HeadStyleStrategy', 50000);
}
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    console.log('文本已复制到剪贴板。');
  } catch (err) {
    console.error('无法复制到剪贴板：', err);
  }
}
const generateQRCode = () => {
  const rows = insThis.volist.getSelectedRows();
  if(rows.length !== 1) {
    _this.$Message.error('请选中一条记录');
    return;
  }
  // 判断操作权限
  const roles = _this.$cache.getUser().roles;
  const userId = _this.$cache.getUser().id;
  let managerflag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0203' || item.code === 'R0302' || item.code === 'R0202') {
        if(managerflag === false && rows[0].pmId != userId){
          managerflag = true
        }
      }
    })
  }
  if(managerflag){
    _this.$Message.error('仅可操作项目经理为自己的数据！');
    return;
  }
  if(rows[0].acceptanceStatus !== 'Unaccepted'){
    _this.$Message.error('仅未验收合同可生成二维码');
    return;
  }
  if(rows[0].bizType !== 'DIRECT_LEASE_MOV_DOM' && rows[0].bizType !== 'DIRECT_LEASE_MOV_EXT'  && rows[0].bizType !== 'DIRECT_LEASE_IMMOV'
      && rows[0].bizType !== 'FORMAL_BACK_LEASE_INVOICE' && rows[0].bizType !== 'FORMAL_BACK_LEASE_NON_INVOICE'){
    _this.$Message.error('仅直租/形回合同可生成二维码');
    return;
  }
  if(rows[0].contractStatus == 'Abandon' || rows[0].contractStatus == 'Finish'  || rows[0].contractStatus == 'DebtFinish'){
    _this.$Message.error('合同撤销/合同结束/合同结束（呆账核销）的合同无需生成二维码');
    return;
  }


  _this.$rest.post("/follow/queryQRLink", {
    'contractId': rows[0].contractId
  }, null, 'after').then(result => {
    _this.$openModal(<div style={{display:'flex',flexDirection:'column',alignItems:'center',textAlign:'center',padding:'10px'}}>
      <QRCode value={result.data} size={250}/>
      <a onClick={()=>{window.open(result.data)}} style={{margin:'10px 0'}}>{result.data}</a>
      <Button onClick={()=>copyToClipboard(result.data)}>一键复制</Button>
    </div>,{
      width:'800px',
      title:'验收链接查看'
                 })
  });
}
let controlRateListModal = null;
const closeSelf = () => {
  if (controlRateListModal) {
    controlRateListModal.close();
  }
}

const queryControlRateList = () => {
  controlRateListModal = _this.$openModal(<ControlRateList closeSelf={closeSelf}/>, {
    title: '控管率查询',
    width: '98%',
    defaultButton: true,
    getContainer: () => document.getElementById(activeTabId),

  });
}

const followMattersApply = () => {
  const rows = insThis.volist.getSelectedRows();
  if(rows.length !== 1) {
    _this.$Message.error('请选中一条记录');
    return;
  }
  // 判断操作权限
  const roles = _this.$cache.getUser().roles;
  const userId = _this.$cache.getUser().id;
  let managerflag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0203' || item.code === 'R0302' || item.code === 'R0202') {
        if(managerflag === false && rows[0].pmId !== userId){
          managerflag = true
        }
      }
    })
  }
  if(managerflag){
    _this.$Message.error('仅可操作项目经理为自己的数据！');
    return;
  }
  openModal(<SelectFollowType/>,{
    title:'发起事项跟踪',
    width:'30%',
    defaultButton:true,
    onOk:(modal,component,btn)=>{
      const followType = component.getFollowType();
      if(followType == null){
        return;
      }
      _this.$openLoading('发起事项跟踪中。。。')
      _this.$rest.post("/follow/startFollowMattersFlowVerification", {
        'contractId': rows[0].contractId,
        'followType': followType
      }, null, 'after').then(result => {
        if(result.data){
          _this.$rest.post("/follow/startFollowMattersFlow", {
            'contractId': rows[0].contractId,
            'followType': followType
          }, null, 'after').then(result => {
            _this.$closeLoading()
            const record = {
              taskId: result.data.lastTaskId
            };
            _this.$flexTabs.open(result.data.summary, 'After/Follow/FollowMattersApplyProcessor', {
              record,
            });
          }).catch(e => {
            _this.$closeLoading()
            _this.$Message.error("事项跟踪发起失败，请联系管理员");
          });
        } else {
          _this.$closeLoading()
          _this.$Message.error(result.msg);
        }
      }).catch(e => {
        _this.$closeLoading()
        _this.$Message.error("事项跟踪发起失败，请联系管理员");
      });
      modal.close()
    }
  })
}


const followLicensesApply = () =>{
  _this.$openLoading('发起批量许可证跟进中。。。')
  _this.$rest.post("/follow/startFollowLicensesFlow", null, 'after').then(result => {
    _this.$closeLoading()
    const record = {
      taskId: result.data.lastTaskId
    };
    _this.$flexTabs.open(result.data.summary, 'After/Follow/FollowLicensesFlowProcessor', {
      record,
    });
  }).catch(e => {
    _this.$closeLoading()
    _this.$Message.error(e.message);
  });
}

const followTermConfig = () => {
  _this.$openModal(<FollowTermConfigList />, {
    title: '跟踪期限设置',
    width:'80%',
    defaultButton: true,
    onOk: (modal, compnent, btn) => {
      modal.close();
    }
  });
}

const queryFollowTerm = () => {
  const rows = insThis.volist.getSelectedRows();
  if(rows.length !== 1) {
    _this.$Message.error('请选中一条记录');
    return;
  }
  _this.$openModal(<FollowTermInfo followId={rows[0].followId} contractId={rows[0].contractId} />, {
    title: '查看跟踪期限',
    width:'50%',
  });
}

const followMattersChange = () => {
  const rows = insThis.volist.getSelectedRows();
  if(rows.length !== 1) {
    _this.$Message.error('请选中一条记录');
    return;
  }
  // 判断操作权限
  const roles = _this.$cache.getUser().roles;
  const userId = _this.$cache.getUser().id;
  let managerflag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0203' || item.code === 'R0302' || item.code === 'R0202') {
        if(managerflag === false && rows[0].pmId !== userId){
          managerflag = true
        }
      }
    })
  }
  if(managerflag){
    _this.$Message.error('仅可操作项目经理为自己的数据！');
    return;
  }

  _this.$openModal(<FollowMattersChangeApplyInfo param={{followId:rows[0].followId,contractId:rows[0].contractId}}/>, {
    title: '修改',
    width:'80%',
    defaultButton: true,
    onOk(modal, component, button) {
      _this.$openLoading(null,2000)
      component.validate((err)=>{
        if(err){
          _this.$closeLoading()
          return;
        }
        let isChange = component.isChange();
        if(isChange === 'warning'){
          _this.$closeLoading()
          return;
        }
        if(!component.isChange()){
          _this.$Message.error('未修改任何内容，请确认！');
          _this.$closeLoading()
          return;
        }
        let flowMessage = "";
        if(component.acceptanceChangeIsFlow()){
          flowMessage = `“验收状态”`;
        }
        if(component.invoiceChangeIsFlow()){
          if(flowMessage == ""){
            flowMessage = `“发票状态”`;
          } else {
            flowMessage = flowMessage + `、“发票状态”`;
          }
        }
        if(component.licenseChangeIsFlow()){
          if(flowMessage == ""){
            flowMessage = `“许可证状态”`;
          } else {
            flowMessage = flowMessage + `、“许可证状态”`;
          }
        }

        if(flowMessage != ""){
          _this.$closeLoading()
          const data = component.getData();
          _this.$Modal.confirm({
            title: '确认修改',
            content: flowMessage+`信息修改将触发审批流程`,
            onOk: () => {
              _this.$openLoading('发起跟踪修改流程中。。。',2000)
              _this.$rest.post("/follow/startFollowMattersChangeFlowVerification", {
                'contractId': rows[0].contractId,
              }, null, 'after').then(result => {
                if(result.data){
                  _this.$rest.post("/follow/startFollowMattersChangeFlow", {
                    ...data,
                    contractId: rows[0].contractId
                  }, null, 'after').then(result => {
                    _this.$closeLoading()
                    const record = {
                      taskId: result.data.lastTaskId
                    };
                    _this.$flexTabs.open(result.data.summary, 'After/Follow/FollowMattersChangeApplyProcessor', {
                      record,
                    });
                  }).catch(e => {
                    _this.$closeLoading()
                    _this.$Message.error("事项跟踪发起失败，请联系管理员");
                  });;
                } else {
                  _this.$closeLoading()
                  _this.$Message.error(result.msg);
                }
              }).catch(e => {
                _this.$closeLoading()
                _this.$Message.error("事项跟踪发起失败，请联系管理员");
              });
              modal.close()
            }
          });
        } else {
          _this.$closeLoading()
          const data = component.getData();
          _this.$Modal.confirm({
            title: '提示',
            content: `确认修改？`,
            onOk: () => {
              _this.$openLoading('修改中...',2000)
              _this.$rest.post('/follow/updateFollowMattersInfo',{
                ...data,
                contractId:rows[0].contractId
              }, null, 'after').then(res => {
                _this.$closeLoading()
                if(res.code==='00000000'){
                  if(res.data){
                    _this.$Message.info('修改成功');
                    modal.close();
                    insThis.volist.refresh()
                  }
                }
              }).catch(e=>{
                _this.$Message.error('修改失败');
                _this.$closeLoading()
              })
            }
          });
        }
      })
    }
  });
}

const followMattersHistory = () => {
  const rows = insThis.volist.getSelectedRows();
  if(rows.length !== 1) {
    _this.$Message.error('请选中一条记录');
    return;
  }
  _this.$openModal(<FollowMattersHistoryList contractId={rows[0].contractId}/>, {
    title: '历史记录'
  });
}

const render = () => {


  return <div>
    <HeaderStatis goToDetail={queryControlRateList} />
    <DataTable
      dataFormId="follow-FollowMattersList"
      formReady={formReady}
      contextPath="after"
      autoScroll={true}
      selectionType="multiple"
      pageSize={20}
      enableTotal
  />
    </div>
}

onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

</script>
<style lang='less'>

</style>
