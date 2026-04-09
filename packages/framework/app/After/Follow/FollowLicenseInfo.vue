<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,CheckBox, Upload} from '@amix/components';
import { reactive } from 'vue';

const props = defineProps({
  followId: String,
  contractId: String,
  readOnly: Boolean,
  contractApplyId:String,
  objectId: String,
  objectType: String,
  taskName:String,
  taskDefKey:String,
  fileRefresh:Function,
  followMattersInfoRef:Function
})

const linkStyle={display: 'flex',alignItems: 'center',height: '32px'};

const _this = getCurrentInstance().proxy;
const state = reactive({
  fileName:'',
  uploading:false,
})
const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemOnChange('licenseApproveDate',(text)=>{
    _this.voinfo.validateItem('licenseExpiryDate')
  })
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
  state.fileName=_this.voinfo.getValue('licenseFileName')
  state.fileId = _this.voinfo.getValue('licenseFileId')

  _this.voinfo.addValidate("validateLicenseDate", (value, object) => {
    return new Promise((resolve, reject) => {
      if(_this.voinfo.getValue('licenseExpiryDate') != null && _this.voinfo.getValue('licenseApproveDate') != null){
        if (value == null || Date.parse(value) > Date.parse(_this.voinfo.getValue('licenseApproveDate'))) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "许可证到期日需大于许可证批准日！",
          });
        }
      } else {
        resolve({ passed: true });
      }
    });
  });

  if (props.followMattersInfoRef().licenseStatus === "Obtained") {
    _this.$rest.get('/contract/getContractInfoByContractId/' + props.contractId + '/0', {}, {}, 'after').then(res => {
      if (res.data) {
        resetLicenseRequired(res.data.contractInfo.bizDirectionBig, res.data.contractInfo.bizDirectionSmall, "2");
      }
    }).catch(error => {
    })
  } else {
    resetLicenseRequired(null, null, null);
  }
}

// 重置许可证相关字段必填项
const resetLicenseRequired = (bizDirectionBig, bizDirectionSmall, medicalInstitutionLicense) => {
  // “业务方向（大类）=医疗普惠”&“业务方向（小类）≠宠物诊疗”&“许可证状态=已取得”时，许可证编号、许可证批准日、许可证到期日必填（可选长期有效）；其他情况下，这些字段非必填。
  if (bizDirectionBig === "01" && bizDirectionSmall !== "0103" && medicalInstitutionLicense === "2") {
    _this.voinfo.setItemRequired("licenseNo", true);
    _this.voinfo.setItemRequired("licenseApproveDate", true);
    _this.voinfo.setItemRequired("licenseExpiryDate", true);
  } else {
    _this.voinfo.setItemRequired("licenseNo", false);
    _this.voinfo.setItemRequired("licenseApproveDate", false);
    _this.voinfo.setItemRequired("licenseExpiryDate", false);
  }
  if (!props.readOnly) {
    _this.voinfo.setItemNotes('licenseExpiryDate', () => {
      return <a style={linkStyle} onClick={initBizLicenseExpireDate}>长期有效</a>
    });
  }
}

const initBizLicenseExpireDate = () => {
  _this.voinfo.setValue('licenseExpiryDate', '2099-12-31')
}


const uploadLicense = (fileStatus, res, instance) => {
  if (fileStatus === "done") {
          // Notify.success("上传成功！");
          // 处理按钮
          // 更新流程关联的凭证证明的fileId
          // const fieldId = res.response.fileId;
          // const fileName = res.response.name;
          if(res && res.response){
            _this.$rest.post('/follow/uploadLicenseFile',{
              contractId:props.contractId,
              contractApplyId:props.contractApplyId,
              followId:props.followId,
              licenseFileId:res.response.data.fileId,
              licenseFileName:res.response.data.name,
              objectId:props.objectId,
              objectType:props.objectType,
              taskName:props.taskName,
              taskDefKey:props.taskDefKey,
            }, null, 'after').then(data => {
              state.fileName = res.response.data.name
              state.fileId= res.response.data.fileId
              state.uploading = false;
              _this.$Message.success('上传成功!')
              props.fileRefresh&&props.fileRefresh()
            }).catch(e => {
              state.uploading = false;
              _this.$Message.error("上传失败！");
            });
          }
          // 增加删除键
        } else if (fileStatus === "uploading") {
          state.uploading = true;
          
            // Notify.info("上传中...");
        } else {
            Notify.error("上传失败！")
        }
        instance.setLoading(false)
}

const saveData = (cb) => {
  return _this.voinfo.saveData(null, {
    contractId: props.contractId,
    licenseFileId:state.fileId,
    licenseFileName:state.fileName
  })
}
const saveWithoutValidate = (cb) => {
  return _this.voinfo.saveWithoutValidate(null, {
    contractId: props.contractId,
    licenseFileId:state.fileId,
    licenseFileName:state.fileName
  });
}
const eyePreviewFile = () => {
    _this.$previewDocument({fileId:state.fileId,fileName:state.fileName})
  }
  const deleteFile = () =>{
    _this.$rest.post('/follow/deletedLicenseFile',{
      contractId:props.contractId,
      contractApplyId:props.contractApplyId,
      objectId:props.objectId,
      objectType:props.objectType,
    }, null, 'after').then(()=>{
      state.fileName = undefined
      state.fileId = undefined
      _this.$Message.success('删除成功！')
      props.fileRefresh&&props.fileRefresh()
    }).catch(e=>{
      _this.$Message.error(e.message||'删除失败！')
    })
  }
const render = () => {
  return <Spin tip={'上传中。。。'}spinning={state.uploading}>
    {props.readOnly&&state.fileName?<a onClick={()=>eyePreviewFile()}>{state.fileName}</a>:
    <div style={{display:'flex',alignItem:'center'}}><Upload
      classType={'primary'}
      action={'/file/opr/uploadFile/simple'}
      contextPath={'config'}
      name={state.fileName?'重新上传':'上传许可证'}
      onChange={uploadLicense}
    />{state.fileName&&<div style={{marginLeft:'10px',display:'flex',alignItems:'center'}}><a onClick={()=>eyePreviewFile()}>{state.fileName}</a><Icon type={'gy-delete'} onClick={deleteFile} style={{marginLeft:'5px'}}></Icon></div>}
    </div>
    }
    <DetailInfo
        dataFormId="follow-FollowLicenseInfo"
        dataReady={dataReady}
        formReady={formReady}
        reading={props.readOnly}
        saveMessageEnable={false}
        contextPath="after"
        params={{
          followId: props.followId,
          contractId: props.contractId
        }}
    />
  </Spin>;
}
defineExpose(({
  saveData,
  saveWithoutValidate
}))
</script>
<style lang='less'>

</style>
