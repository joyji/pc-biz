<template>
  <div>
      <DetailInfo 
        dataFormId="inpection-CollApplyInfo"
        contextPath="after"
        :reading="props.readOnly"
        :params="{id: props.param.ObjectId}"
        :dataReady="dataReady"
      />
    </div>
</template>

<script setup lang="jsx">
import {nextTick} from "vue";
import SelectPayerList from './SelectPayerList.vue';
import {MultiTablePicker,Icon} from "@amix/components"
const props = defineProps(["param", 'readOnly','refresh']);
const _this = getCurrentInstance().proxy;

const state = reactive({
  selectedKeys:[],
  selectedRows:[],   
})

const dataReady = async (voinfo) => {
  _this.voinfo = voinfo;
  state.selectedRows=[];


  let payerId = _this.voinfo.getValue('payerId');
  let payerName = _this.voinfo.getValue('payerName');
  let payerNameArr=[];
  if (payerId) {
    state.selectedKeys = payerId.split(';');
  }
  if (payerName) {
    payerNameArr= payerName.split(';');
  }
  if(state.selectedKeys.length == payerNameArr.length){
    state.selectedKeys.forEach((id,idx) => {
      state.selectedRows.push({"repaymentCustId":id,"repaymentCustName":payerNameArr[idx]});
    });
  }

  if (props.param.workflowTask.taskDefKey == 'CollApply01' && !props.readOnly) {
    _this.voinfo.setItemSuffix('payerName', () => {
      return (
          <Icon type="Icon-Form-SelectPopup-Nomal" onClick={()=>{
            _this.$openModal(h(<SelectPayerList selectedKeys={state.selectedKeys}  selectedRows={state.selectedRows} />), {
              defaultButton: true,
              width: '800px',
              title: '选择还款主体',
              onOk: (modal, compnent, btn) => {
                // 判断已选数据主体，是否存在勾选的内容中
                state.selectedRows= compnent.getSelectedRows(); //取用户最终选中的数据，并更新到selectedRows入参中

                let payerIds = [];
                let payerNames = [];
                state.selectedRows.forEach(item => {
                  payerIds.push(item.repaymentCustId);
                  payerNames.push(item.repaymentCustName);
                });

                _this.$openLoading();
                let select = [];
                _this.$rest.post(`/inpection/getCollContract/${props.param.ObjectId}`, {}, null, 'after')
                    .then((res) => {
                      _this.$closeLoading()

                      select = res;
                      if (select && select.length && !select.every(element => payerIds.includes(element))) {
                        _this.$Message.error("已选数据列表的还款主体不在当前选择的数据中，请重新选择！");
                        return;
                      }
                      compnent.clearSelectedRows();//清空弹层中上次操作的数据
                      
                      state.selectedKeys = payerIds;
                      _this.voinfo.saveData((err, values) => {
                        if (err) {
                          _this.$Message.error('保存错误');
                        } else {
                          _this.voinfo.setValue("payerId", payerIds.join(';'));
                          _this.voinfo.setValue("payerName", payerNames.join(';'));
                          props.refresh();
                        }
                      }, {payerId: payerIds.join(';'), payerName: payerNames.join(';')});
                      modal.close();
                    }).catch((res) => {_this.$closeLoading()});
              }
            })
          }} />
      )
    });
  }

}

const save = () => {
  return new Promise((resolve, reject) => {
    _this.voinfo
      .saveData()
      .then((res) => {
        resolve && resolve(res);
      })
      .catch((e) => {
        reject && reject(e);
      });
  });
};

const getData = () => {
  return _this.voinfo.getData();
};

const getVoinfo = () => {
  return _this.voinfo;
};

defineExpose({ save,getData,getVoinfo });
</script>
<style lang='less'>
.pickerResult{
  .seletedItem{
    display: inline-flex;
    align-items: center;
    background-color: #ddd;
    border-radius: 2px;
    padding:4px 8px;
    margin: 0 8px 8px;
  }
}
</style>