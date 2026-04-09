<template>
  <component :is="render"></component>
  <Modal v-show="state.open" :open="state.open" title="确认" @cancel="state.open=false" width="500px">
    <div class="modalTips">{{state.message}}</div>
    <template #footer>
      <div class="modalBtns">
        <a-button size="small" key="back"  class="ro-button-small" type="primary" @click="state.open=false">确认</a-button>
      </div>
    </template>
  </Modal>
</template>
<script lang="jsx" setup>

import AddIndex from "./AddIndex.vue";
import { openCustDetailPage } from "@/hooks/useAfterApiHook";
import { cache } from "@amix/tools";
import {Modal} from "ant-design-vue";
import {reactive} from "vue";

const props = defineProps({
  param: Object,
  id: String,
});
let _this = getCurrentInstance().proxy;
const attrs = useAttrs();

const state = reactive({
  open:false,
  message:''
})

_this.voList = null;

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      type: "primary",
      icon: "Icon-Btn-Add-2",
      name: "认领",
      permissionCode: "D295",
      onClick: claimant,
    },
    {
      name: "解除认领",
      permissionCode: "D296",
      onClick: () => removeClaimant(),
    },
    {
      name: "查看详情",
      selectBind: true,
      permissionCode: "D297",

      onClick: () => openSelectCreditInfo(),
    },
    {
      name: "权限申请",
      type: "secondary",
      permissionCode: "D298",
      selectBind: false,
      onClick: turnOverAllowHold,
    },
    {
      name: "认领记录表",
      permissionCode: "D299",
      onClick: () => claimantLog(),
    },
    {
      name: "查看前筛报告",
      onClick: () => view(),
    },
  ]);
  _this.voList.setColumnTemplate("fileName", (text, record, i) => {
    console.log("record.claimant" + record.claimant);
    if (record.claimant === null || record.claimant === "") {
      return;
    }
    return <a onClick={() => fileNameOpen(text, record, i)}>{text}</a>;
  });

  // _this.voList.setColumnTemplate('custName', (text, record, i) => {
  //   return <a onClick={() => toDetail(record)}>{text}</a>;
  // })
  _this.voList.setColFixed(["entryNumber", "custCode", "custName"], "left");
};

const view = () =>{
  let selectedRow = _this.voList.getSelectedRow();

  if (!selectedRow || selectedRow.length === 0 ) {
    _this.$Message.error('请选择一条数据！')
  }
  if(!selectedRow.preReport){
    _this.$Message.error('未生成前筛报告！')
    return;
  }

  _this.$rest.download(`/file/opr/downloadFileByFileId/${selectedRow.preReport}`, 'get' ,undefined,undefined,undefined,'config')
}

const claimantLog = () => {
  _this.$flexTabs.open("操作记录", "Cust/MiniProgram/ClaimantLog");
};

///定义组件引用对象
const addEnterpriseInfoRef = ref({});

const claimant = (record) => {
  const row = _this.voList.getSelectedRow();

  const dataList = _this.voList.getSelectedRow();
  if (!dataList) {
    _this.$Message.error("请选中一条记录");
    return;
  }

  //判断当前角色
  const roles = _this.$cache.getUser().roles;
  let flag = false;
  if (roles) {
    roles.forEach(function (item, index, array) {
      if (item.code === "R0205") flag = true;
    });
  }

  if (flag) {
    _this.$openModal(
      <AddIndex param={{ recordId: row.id }} ref={addEnterpriseInfoRef} />,
      {
        title: "认领原因",
        defaultButton: true,
        width: "480px",
        ...props,
        onOk: (modal, component) => {
          addEnterpriseInfoRef.value.getVoInfo().validate((error) => {
            if (!error) {
              _this.$Modal.confirm({
                title: "确认",
                content: "是否要认领此数据？",
                okText: "确定",
                cancelText: "取消",
                onOk: () => {
                    _this.$openLoading("",10000);
                  dataList.managerId = addEnterpriseInfoRef.value
                    .getVoInfo()
                    .getValue("managerId");
                  dataList.managerName = addEnterpriseInfoRef.value
                    .getVoInfo()
                    .getValue("managerName");
                  dataList.departmentName = addEnterpriseInfoRef.value
                    .getVoInfo()
                    .getValue("departmentName");
                  dataList.departmentId = addEnterpriseInfoRef.value
                    .getVoInfo()
                    .getValue("departmentId");
                  dataList.applyReason = addEnterpriseInfoRef.value
                    .getVoInfo()
                    .getValue("applyReason");
                  _this.voList
                    .invoke("claimant", dataList)
                    .then((res) => {
                      if (res) {
                        state.message = res;
                        state.open = true;
                      } else {
                        _this.$Message.info("认领成功");
                      }
                      _this.$closeLoading();
                      modal.close();
                       tableRefresh();
                    }).catch((e) => {
                      _this.$Message.error(e.message);
                      modal.close();
                      _this.$closeLoading(); 
                    });
                   
                },
              });
            }
          });
        },
      }
    );
  } else {
    _this.$Modal.confirm({
      title: "确认",
      content: "是否要认领此数据？",
      okText: "确定",
      cancelText: "取消",
      onOk: () => { 
         _this.$openLoading();
        dataList.managerId = _this.$cache.getUser().id;
        dataList.managerName = _this.$cache.getUser().name;
        dataList.departmentId = _this.$cache.getUser().orgId;
        let fullNameSplit = _this.$cache.getUser().org.fullName.split("/");
        let deptName = "";

        if (fullNameSplit != null && fullNameSplit.length > 5) {
          deptName = fullNameSplit[3] + "/" + fullNameSplit[fullNameSplit.length - 1]; // 当数组长度大于5时，组合特定索引的值[^1]
        } else if (fullNameSplit != null && fullNameSplit.length > 4) {
          deptName = fullNameSplit[3] + "/" + fullNameSplit[fullNameSplit.length - 1]; // 当数组长度大于4且小于等于5时，组合特定索引的值[^2]
        } else if (fullNameSplit != null && fullNameSplit.length === 4) {
          deptName = fullNameSplit[fullNameSplit.length - 1]; // 当数组长度等于4时，直接取最后一个值[^3]
        }
        dataList.departmentName = deptName;
        _this.voList
          .invoke("claimant", dataList)
          .then((res) => {
            if (res) {
              state.message = res;
              state.open = true;
            } else {
              _this.$Message.info("认领成功");
            }
            _this.$closeLoading();
            tableRefresh();
            }).catch((e) => {
            _this.$Message.error(e.message);
            _this.$closeLoading();
          });
      },
    });  
  }
};

const removeClaimant = (record) => {
  const row = _this.voList.getSelectedRow();
  const dataList = _this.voList.getSelectedRow();
  if (!dataList) {
    _this.$Message.error("请选中一条记录");
    return;
  }

  _this.$Modal.confirm({
    title: "确认",
    content: "是否解除认领？",
    okText: "确定",
    cancelText: "取消",
    onOk: () => {
       _this.$openLoading();
      _this.voList
        .invoke("removeClaimant", dataList)
        .then((res) => {
          _this.$Message.info("解除认领成功");
          _this.$closeLoading();
          tableRefresh();
        })
        .catch((e) => {
          console.log("message:" + e.message);
          _this.$Message.error(e.message);
          _this.$closeLoading();
        });
    },
  });
};

const turnOverAllowHold = () => {
  const dataList = _this.voList.getSelectedRow();
  if (!dataList) {
    _this.$Message.error("请先勾选某条数据，再点击申请权限按钮");
    return;
  }
  _this.voList.invoke("checkPeople", dataList).then((res) => {
    if(res === '01'){
       console.log('checkPeople===>company');
     _this.$openLoading();
      _this.$rest.get(`/cust/permission/startEntPermissionApply`).then((res) => {
        _this.$closeLoading();
        _this.$flexTabs.open("权限申请","Cust/CustomerMana/Permission/CustPermissionApply",{
        record: res.record,custType: "company",});
      }).catch((e) => {
        _this.$closeLoading();
        _this.$Message.error(e.message || "发起失败");
      });
    }else{
        console.log('checkPeople===>person');
      _this.$openLoading();
      _this.$rest.get(`/cust/permission/startIniPermissionApply`).then((res) => {
        _this.$flexTabs.open("权限申请","Cust/CustomerMana/Permission/CustPermissionApply",{
            record: res.record,custType: "person",});
        _this.$closeLoading();
      }).catch((e) => {
        _this.$closeLoading();
        _this.$Message.error(e.message || "发起失败");
      });
    }
  });
};

const toDetail = (record) => {
  openCustDetailPage(_this, record.custId, true);
};

const fileNameOpen = (text, record, i) => {
  // _this.$previewDocument({fileId:record.fileUrl,fileName:record.oldFileName})
  console.log(record);
  const oldFileUrl = _this.$rest.getRequestURL(
    `/file/opr/showFile/${record.fileUrl}`,
    {},
    "config"
  );
  _this.$flexTabs.open(
    `${langData.base.appframe.common.online}-${record.oldFileName || record.fileName}`,
    `ShowCase/Office/PDFViewerCase`,
    {
      url: oldFileUrl,
    }
  );
};

const openSelectCreditInfo = () => {
  const row = _this.voList.getSelectedRow();
  _this.$flexTabs.open(
    "征信授权书签署查看",
    "Cust/Credit/CreditSign/MinProgramSginRecordUpdateInfo",
    {
      id: row.id,
      creditRecordIdNew: row.creditRecordId,
      flag: "1",
    }
  );
};
// //操作记录
// const handleShowRecord = (record) => {
//   const dataList = _this.voList.getSelectedRow();
//   if(dataList.signMethod==='2'){
//     //线下
//     _this.$Message.error('该客户为线下签署无操作记录')
//     return;
//   }

//   //  _this.$openModal(<RecordList   />, {
//   //    contractDocumentId: dataList.contractDocumentId,
//   //    title: '操作记录',
//   //    width: '88%',
//   //    defaultButton: false
//   //  }
//   //  )
//   }

//签约撤销
// const signRevocation = () =>{
//   const dataList = _this.voList.getSelectedRow();
//   _this.voList.invoke('initSignRevocation',dataList).then(() => {
//       _this.$Modal.confirm({
//           title: '签约撤销提示',
//           content: '请确认是否撤销已选中客户项下合同所属批次内全部合同文件？',
//           onOk: () => {
//             _this.voList.invoke('recordStatusEffective',dataList).then(() => {
//               _this.$Message.success("签约撤销成功")
//               _this.voList.refresh()
//             }).catch(e=>{
//               _this.$Message.error(e.message)
//             })

//           },
//           onCancel: () => {
//           }
//         });
//        }).catch(e=>{
//         _this.$Message.error(e.message)
//       })

// };

const dataReady = (voList) => {
  // voList.setColumnTemplate('templateCode', (text, record, i) => {
  //     return (
  //         <a onClick={() => openTextTemplateInfo(record)}>{text}</a>
  //     );
  // });
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const render = () => {
  return (
    <div>
      <DataTable
        dataFormId="miniprogram-MiniprogramCreditAuthorizationRecordList"
        formReady={formReady}
        dataReady={dataReady}
        autoScroll={true}
        pageSize={20}
        contextPath={"cust"}
      />
    </div>
  );
};
</script>

<style lang="less"></style>
