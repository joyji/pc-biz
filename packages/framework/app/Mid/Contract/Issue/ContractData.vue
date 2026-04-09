<template>
  <component :is="initPage"></component>
  <Modal v-show="state.previewVisible" :open="state.previewVisible" :title="state.previewTitle" :footer="null" @cancel="handleCancel" width="800px" height="500px" class="previewImage">
        <img alt="图片预览" :src="state.previewImage" style="max-width: 100%;"/>
  </Modal>
</template>

<script setup lang="jsx">

import { ContractTemplateTable ,ContractLayout, Spin} from "@amix/components";
import ContractDocumentSingleList from "./document/ContractDocumentSingleList.vue";
import ContractDocumentList from "./document/ContractDocumentList.vue";
import CreditDocumentList from "./document/CreditDocumentList.vue";
import {onUnmounted } from "vue";
import {Modal} from 'ant-design-vue'
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean,
  getSubRegionComponent:Function,
  refreshContractValidDocumentList:Function,
});
const state = reactive({ 
  fileList1:[],
  fileList2:[],
  hasInitContractTmp:false,
  hasInitFileList:false,
  dataList:[],
  isFormalBackNotFull: false, 
  previewVisible:false,
  previewTitle:'',
  previewImage:'',
  loading:true,
  initDbcSelected: false,
  initFsSelected: false,
  initWtSelected: false,
 });
let contractDocumentListRef = ref(null);
let contractDocumentSingleRef = ref(null);
let contractTemplateTableRef = ref(null);
const render=ref(null)

onMounted(() => {
  getContractList();//初始化 state.dataList 
  getIsFormalBackNotFull();
});
onUnmounted(()=>{
  Object.keys(state).map(key => {
    state[key] = null
  })
  contractDocumentListRef = null;
  contractDocumentSingleRef = null;
  contractTemplateTableRef = null;
})
const generateContract = () => {

  if (state.isFormalBackNotFull && state.fileList2.length == 0) {
    _this.$Message.error('设备明细清单（形回不足额时需上传）必填')
    return
  }


  // 生成合同需要加弹出框
  // 上传成功之后会走这个方法
  //TODO
  const templates = []
  let documentCreatedFlag1 = false;
  let documentCreatedFlag2 = false;
  const templateArray = contractTemplateTableRef.value.getAllContractList();
  let shouldCheckManifestFile = false
  for (let item of templateArray) {
    const contractWordDetails = item?.contractWordDetail || []
    for (let contractWordDetail of contractWordDetails) {
      const selecteds = contractWordDetail?.selecteds || []
      for (let selectedId of selecteds) {
        const templateDetails = contractWordDetail?.templateDetail || []
        for (let templateDetail of templateDetails) {
          if (templateDetail?.templateId === selectedId && templateDetail?.templateNo) {
            templates.push({
              docNo: templateDetail?.templateNo,
              docName: templateDetail?.templateName,
              docSmallType: contractWordDetail?.templateShowClassifyDetail,
              docSmallTypeCode: contractWordDetail?.templateSubcategory,
              signOrder: contractWordDetail?.esignOrder || 1,
            })

            if(templateDetail?.templateNo === 'T202409130002'){
              documentCreatedFlag1 = true;
            }
            if(templateDetail?.templateNo === 'T202411290026' || templateDetail?.templateNo === 'T202411290027' || templateDetail?.templateNo === 'T202411290063' || templateDetail?.templateNo === 'T202410120001'){
              documentCreatedFlag2 = true;
            }
            if (templateDetail?.templateName && templateDetail?.templateName.includes('购买合同')) {
              shouldCheckManifestFile = true
            }
          }
        }
      }
    }
  }
  if (templates.length <= 0) {
    _this.$Message.info('请先勾选合同模板')
    return
  }
  for (const tmp of templates) {
    if (tmp.docNo === 'T202509040003' && !state.initDbcSelected) {
      _this.$Message.error('不满足谛宝诚回购担保确认函生成条件');
      return;
    }
    if (tmp.docNo === 'T202509040002' && !state.initFsSelected) {
      _this.$Message.error('不满足菲森保证金担保确认函生成条件');
      return;
    }
    if (tmp.docNo === 'T202509040001' && !state.initWtSelected) {
      _this.$Message.error('不满足威图回购担保确认函生成条件');
      return;
    }
  }
  // 担保人决议需要和保证函或者保证合同一起生成
  if (documentCreatedFlag1 && !documentCreatedFlag2) {
    _this.$Message.info('担保人决议需要和担保合同一起生成!')
    return
  }

  const cb = () => {
    Promise.all(
      ['businessInfo', 'creditInfo'].map((x) => props.getSubRegionComponent(x))
        .filter((x) => x && x.saveAll)
        .map((x) => x.saveAll())
    ).then(res => {
      _this.$openLoading('生成合同中...');
      _this.$rest.post('/contractIssue/generateContract', {
        contractApplyId: props.param.contractApplyId,
        contractDocuments: templates,
      }, undefined, "mid").then(res => {
        _this.$closeLoading();
        contractDocumentListRef.value.tableRefresh()
        props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList()
      }).catch(err => {
        _this.$closeLoading();
        contractDocumentListRef.value.tableRefresh()
        props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList()
        // _this.$Message.error(err?.message)
        _this.$Modal.info({
          title: '生成合同结果',
          content: <div style={{ whiteSpace: 'pre-wrap' }} >{err?.message}</div>,
          width: '800px',
          onOk: () => { }
        })
      })
    }).catch(e => {
      _this.$Message.error(`生成合同预校验失败${e.tabName || ''}(${e.sourceName || ''})存在必填校验项！请先补充基础数据`);
    })
  }
  if (!shouldCheckManifestFile) {
    cb()
  } else {
    _this.$rest.get(`/contractIssue/contractData/manifest/isUploadedManifestFile/${props.param.contractApplyId}`,{},undefined,"mid")
      .then(res => {
        if (res.data) {
          cb()
        } else {
          _this.$Modal.confirm({
            title: '确认',
            content: '未上传合同配置清单，是否确定生成合同？',
            onOk: () => {
              cb()
            }
          });
        }
      })
      .catch(err => {
        _this.$Message.error(err?.message)
        console.error(err)
      })
  }
};

const getContractList = () => {
  _this.$openLoading('合同资料加载中')
  state.dataList=[];
  let initSelectedList = [];
  if(props.readOnly){
    state.hasInitContractTmp=true;
    getManifestFiles();//初始化清单文件列表
    _this.$closeLoading()
    return
  }
  // openPageInitLoading()
  _this.$rest.get('/contractIssue/queryTemplateParams', { contextPath: 'mid', contractApplyId: props.param.contractApplyId },undefined,"mid" )
  .then(paramRes=>{
    _this.$rest.post('/contractIssue/template/list', { contextPath: 'mid', bizType: props.param.bizType, contractStage: 'CONTRACT_ISSUE', ...paramRes.data },undefined,"mid")
    .then(res => {
      if (res.data) {
        state.dataList=res.data;
        if(contractTemplateTableRef && contractTemplateTableRef.value){
          contractTemplateTableRef.value.refreshContract(res.data)      
        }
      }
      state.hasInitContractTmp=true;

      res.data.forEach(i=>{
        if(i.contractWordDetail&&i.contractWordDetail.length>0){
          i.contractWordDetail.forEach(contractDetail=>{
            if (contractDetail.selecteds && contractDetail.selecteds.length > 0) {
              initSelectedList = [...initSelectedList, ...contractDetail.selecteds]

            }
          });
        }
      });

      initSelectedList.forEach(selected => {
        if (selected === 'T202509040003') {
          state.initDbcSelected = true;
        }
        if (selected === 'T202509040002') {
          state.initFsSelected = true;
        }
        if (selected === 'T202509040001') {
          state.initWtSelected = true;
        }
      });

      getManifestFiles();//初始化清单文件列表
      _this.$closeLoading()
      // closePageInitLoading()
    })
    .catch(err => {
      // closePageInitLoading()
      _this.$Message.error(`获取合同待选列表失败: ${err.message}`)
      state.hasInitContractTmp=true;
      _this.$closeLoading()
    })
  })
  .catch(err=>{
    _this.$closeLoading()
    // closePageInitLoading()

    _this.$Message.error(`获取合同待选列表失败: ${err.message}`)
    state.hasInitContractTmp=true;
  })
}
const getIsFormalBackNotFull = () => {
  _this.$rest.get(`/contractIssue/checkIsFormalBackNotFull/${props.param.contractApplyId}`, { contextPath: 'mid' }, undefined, "mid")
    .then(res => state.isFormalBackNotFull = res.data)
    .catch(err => console.error(err.message))
}
//#region 文件列表展示 和 删除逻辑
const getManifestFiles = () => {
  _this.$rest.get(`/contractIssue/contractData/manifest/list/${props.param.contractApplyId}`, { contextPath: 'mid' },undefined,"mid")
  .then(res => {    
    if (res && res.data && res.data.length>0) {      
      let tempList1=res.data.filter(it=>it.manifestType=='Normal');
      let tempList2=res.data.filter(it=>it.manifestType=='Equip');
      
      state.fileList1=tempList1;
      state.fileList2=tempList2;
      
        
    }
    state.hasInitFileList=true;
    state.loading = false;
    initPage();
  })
  .catch(error => {
    console.error(error)
      // 处理异常
    state.loading = false;
      state.hasInitFileList=true;
      initPage();
  })
}
const handleCancel = (e) => {
  state.previewVisible = false;
  state.previewTitle = '';
}
//图片预览
const previewFile=(file)=>{
  _this.$openLoading();
 let fileId = file ? file.fileId : '';
 //刚上传的时候，fileId 在response.data里面
 if(!fileId && file?.response?.data && file?.response?.data?.length>0){
  fileId=file?.response?.data[0].fileId;
 }
 const fileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${fileId}`,{},'config');
 state.previewImage = fileUrl;
 state.previewVisible = true;
 state.previewTitle = file.name;
 _this.$closeLoading()
}

//下载文件（后期迭代可能用到）
const downloadFile = (file) =>{
 _this.$openLoading();
 let fileIds = file ? file.fileId : '';
 const params = {
  fileIds,
  downloadName:`${dayjs().format('YYYY-MM-DD')}.zip`
 }
 _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config').then(res=>{
  _this.$Message.success('下载成功！')
 }).catch(e=>{
  _this.$Message.error(e.message||'下载失败！')
 })
 _this.$closeLoading()
}

 const signStatusList='INIT,SIGNING,SIGN_COMPLETE,CANCELED,TERMINATE,EXPIRED,DELETED,REJECTED,SCRAP,ARCHIVIST,PRESEALRECALLING,BEING_SCRAPED,FAILED'
const initPage=()=>{
  if(state.loading){
    return null
  }
  return  <div class={'ro-contractData'}>
        <Fieldset legend="合同文件资料" showArrow={true} >
          <ContractLayout generateContractEvent={generateContract} withSealList={false} withRefreshBtn={true}  
          refreshTemplateEvent={refreshTemplateEvent} 
          readOnly={props.readOnly} >
            {{
              templatetable: () => <div>
                <ContractTemplateTable ref={contractTemplateTableRef} dataList={state.dataList} />              
              </div>,
              uploader:() => <div class="pnlUploader">
                <div class="uploadItem">
                  <div class="flexItem">
                    <span>配置清单上传（如有）：</span>
                    <Upload
                      disabled = {props.readOnly } context={'mid'} fileListNumber={5} showUploadList={true} fileList={state.fileList1}
                      action={`/contractIssue/contractData/manifest/uploadFile/${props.param.contractApplyId}/Normal`} onChange={handleUploadChangeNormal}
                      name="上传文件" customDocumentSuffix={['.png', '.jpg', '.gif']}
                      handlePreviewEvent={previewFile}
                    />
                  </div>
                  <div class="desc" style="padding-left:154px">仅支持图片格式</div>
                </div>
                <div class="uploadItem">
                  <div class="flexItem">
                    <span>设备明细清单（形回不足额时需上传）：</span>

                    <Upload
                      disabled = {props.readOnly } context={'mid'} fileListNumber={5} showUploadList={true} fileList={state.fileList2} 
                      action={`/contractIssue/contractData/manifest/uploadFile/${props.param.contractApplyId}/Equip`} onChange={handleUploadChangeEquip}
                      name="上传文件" customDocumentSuffix={['.png', '.jpg', '.gif']}
                      handlePreviewEvent={previewFile}
                    />
                  
                    {state.isFormalBackNotFull?<span class="require">*</span>:<div></div>}
                  </div>
                  <div class="desc" style="padding-left:252px">仅支持图片格式</div>
                </div>
                </div>,
              contactlist: () => <ContractDocumentList ref={contractDocumentListRef} readOnly={props.readOnly} contractId={props.param.contractApplyId} signStatus={signStatusList} showSignOrderSelect={true} refreshContractValidDocumentList={props.refreshContractValidDocumentList} />
            }}
          </ContractLayout>
        </Fieldset>
        <Fieldset legend="单方文件资料" showArrow={true} >
           <div>
            <Fieldset legend="① 文件资料">
              <CreditDocumentList readOnly={props.readOnly}  contractId={props.param.contractApplyId} projManageId={props.param.projManageId} refreshCallBack={()=>{contractDocumentSingleRef?.value?.tableRefresh();props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList()}}/>
            </Fieldset>
            <Fieldset legend="② 确认签约单方文件信息">
              <ContractDocumentSingleList readOnly={props.readOnly}  ref={contractDocumentSingleRef} contractId={props.param.contractApplyId} signStatus={signStatusList} refreshContractValidDocumentList={props.refreshContractValidDocumentList}/>
            </Fieldset>
           </div>
        </Fieldset>
    </div>
 
}

const deleteManifestFile = (manifestId) => {
  ///contractData/manifest/delete/{manifestId}
  _this.$rest.post(`/contractIssue/contractData/manifest/delete/${manifestId}`, { contextPath: 'mid' },undefined,"mid")
  .then(res => {
    if (res) {
      _this.$Message.success('图片已删除')
    } else {
        _this.$Message.error(langData.base.appframe.common.saveFailed)
    }
  })
  .catch(error => {
      // 处理异常
  })
}

   
const handleUploadChangeNormal=(handleType, file, obj)=> {
   
  if (handleType == 'done') {
    if (obj.fileList && obj.fileList.length > 0) {
    // let items=obj.fileList.filter(it=>it.response)[0].response.data;//单文件上传
    let allRes=obj.fileList.filter(it=>it.response);//多文件上传
    allRes.forEach(item=>{
      const resItem=item.response.data;
      state.fileList1=state.fileList1.concat(resItem);
    })
        
    }
  }
  else if(handleType=='removed'){//移除
    let manifestId = file.manifestId || file.response.data[0].manifestId;
    deleteManifestFile(manifestId);
    state.fileList1 = state.fileList1.filter(t => t.manifestId !== manifestId);
  }
}


const handleUploadChangeEquip=(handleType, file, obj)=> {
  if (handleType == 'done') {
    if (obj.fileList && obj.fileList.length > 0) {
      let allRes=obj.fileList.filter(it=>it.response);//多文件上传
        allRes.forEach(item=>{
          const resItem=item.response.data;
        state.fileList2=state.fileList2.concat(resItem);
      })
    }
  } 
  else if(handleType=='removed'){//移除
      let manifestId = file.manifestId || file.response.data[0].manifestId;
      deleteManifestFile(manifestId);
      state.fileList2 = state.fileList2.filter(t => t.manifestId !== manifestId);
  }  
} 
let refreshTemplateEvent = () =>{
  _this.$openLoading('刷新中...', 2000, { maxHeight: 'unset' })
  getContractList()
}
//#endregion

// const render = () => {
//      const signStatusList='INIT,SIGNING,SIGN_COMPLETE,CANCELED,TERMINATE,EXPIRED,DELETED,REJECTED,SCRAP,ARCHIVIST,PRESEALRECALLING,BEING_SCRAPED,FAILED'
//      return <div class={'ro-contractData'}><Spin spinning={state.loading} tip={state.loadingMsg} >
//         <Fieldset legend="合同文件资料" showArrow={true} >
//           <ContractLayout generateContractEvent={generateContract} withSealList={false} withRefreshBtn={true}  
//           refreshTemplateEvent={refreshTemplateEvent} 
//           readOnly={props.readOnly} >
//             {{
//               templatetable: () => <div>
//                 <ContractTemplateTable ref={contractTemplateTableRef} dataList={state.dataList} />              
//               </div>,
//               uploader:() => <div class="pnlUploader">
//                 <div class="uploadItem">
//                   <div class="flexItem">
//                     <span>配置清单上传（如有）：</span>
//                     <Upload
//                       disabled = {props.readOnly } context={'mid'} fileListNumber={5} showUploadList={true} fileList={state.fileList1}
//                       action={`/contractIssue/contractData/manifest/uploadFile/${props.param.contractApplyId}/Normal`} onChange={handleUploadChangeNormal}
//                       name="上传文件" customDocumentSuffix={['.png', '.jpg', '.gif']}
//                       // handlePreviewEvent={previewFile}
//                     />
//                   </div>
//                   <div class="desc" style="padding-left:154px">仅支持图片格式</div>
//                 </div>
//                 <div class="uploadItem">
//                   <div class="flexItem">
//                     <span>设备明细清单（形回不足额时需上传）：-----{state.fileList2.length>0 && state.hasInitFileList2}</span>

//                     <Upload
//                       disabled = {props.readOnly } context={'mid'} fileListNumber={5} showUploadList={state.fileList2.length>0 && state.hasInitFileList2} fileList={state.fileList2} 
//                       action={`/contractIssue/contractData/manifest/uploadFile/${props.param.contractApplyId}/Equip`} onChange={handleUploadChangeEquip}
//                       name="上传文件" customDocumentSuffix={['.png', '.jpg', '.gif']}
//                       // handlePreviewEvent={previewFile}
//                     />
                  
//                     {state.isFormalBackNotFull?<span class="require">*</span>:<div></div>}
//                   </div>
//                   <div class="desc" style="padding-left:252px">仅支持图片格式</div>
//                 </div>
//                 </div>,
//               contactlist: () => <ContractDocumentList ref={contractDocumentListRef} readOnly={props.readOnly} contractId={props.param.contractApplyId} signStatus={signStatusList} showSignOrderSelect={true} refreshContractValidDocumentList={props.refreshContractValidDocumentList} />
//             }}
//           </ContractLayout>
//         </Fieldset>
//         <Fieldset legend="单方文件资料" showArrow={true} >
//           <div>
//             <Fieldset legend="① 文件资料">
//               <CreditDocumentList readOnly={props.readOnly}  contractId={props.param.contractApplyId} projManageId={props.param.projManageId} refreshCallBack={()=>{contractDocumentSingleRef?.value?.tableRefresh();props.refreshContractValidDocumentList&&props.refreshContractValidDocumentList()}}/>
//             </Fieldset>
//           </div>
//           <div>
//             <Fieldset legend="② 确认签约单方文件信息">
//               <ContractDocumentSingleList readOnly={props.readOnly}  ref={contractDocumentSingleRef} contractId={props.param.contractApplyId} signStatus={signStatusList} refreshContractValidDocumentList={props.refreshContractValidDocumentList}/>
//             </Fieldset>
//           </div>
//         </Fieldset>
//       </Spin> 
//     </div>
// }

</script>
<style lang="less">
.ro-contractData{
  .ant-spin-spinning{
    max-height: 1200px !important;
  }
}
.pnlUploader{
  padding: 12px 0;
  display: flex;
  align-items: center;

  .uploadItem{
      margin-right: 80px;
      .flexItem{
        display: flex;align-items: center;
        .require{color: red;padding: 0 5px;}
      }
     .desc{width: 100%;font-size: 12px;color: rgba(0,0,0,0.40);letter-spacing: 0;line-height: 20px;padding-top: 8px;}
  }
}
</style>
