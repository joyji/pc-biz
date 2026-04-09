<template>
    <component :is='_render'></component>
  </template>
  <script lang="jsx" setup>
  import ContractSignList from './ChangeAgreement/ContractSignList';
  import ContractSealList from './ChangeAgreement/ContractSealList';
  import { ContractTemplateTable, ContractLayout } from '@amix/components'; // 选择合同模板组件
  
  const _this  = getCurrentInstance().proxy;
  
  const props = defineProps(['param', 'readOnly', 'baseInfoRef', 'businessId', 'saveWithoutValidate', 'changeContentDetailInfoVoInfo', 'isHistTaskPage']);
  
  const agreementInfoLoading = ref(false);

  const state = reactive({
    dataList:[],
    showRefreshBtn: false,
    generateContractReadOnly: true,
    generateContractBtn: true,
    showGenerateBtn: false,
  });
  
  const render=ref(null);
  
  const contractTemplateTableRef = ref({});
  
  const signListRef = ref();

  const sealListRef = ref();

  const formReady = (voList) => {
    _this.voList = voList;
  }

  const dataReady = () => {
    getContractList();
  }
  
  // 生成合同
  const generateContract = () => {
    if (state.generateContractBtn) {
      state.generateContractBtn = false;
      _this.$rest.get(`/esign/getSignOrder/${props.param.procId}/CONTRACT/ASSET_CHANGE`, {}, null, 'mid')
        .then(res => {
          if (res.code === '00000000') {
            const signOrder = res.data || 1;
            const templates = [];
            const templateArray = contractTemplateTableRef.value.getAllContractList();
            for (const item of templateArray) {
                const contractWordDetails = item?.contractWordDetail || [];
                for (const contractWordDetail of contractWordDetails) {
                    const selecteds = contractWordDetail?.selecteds || [];
                    for (const selectedId of selecteds) {
                        const templateDetails = contractWordDetail?.templateDetail || []
                        for (const templateDetail of templateDetails) {
                            if (templateDetail?.templateId === selectedId && templateDetail?.templateNo) {
                                templates.push({
                                    tplNo: templateDetail?.templateNo, // 模版编号
                                    // tplNo: 'T202409250003',
                                    tplSubclass: contractWordDetail?.templateSubcategory, // 模版小类
                                    signOrder,
                                    onlineSigning: 'Y', // 是否线上签约
                                })
                            }
                        }
                    }
                }
            }
            if (templates.length <= 0) {
                _this.$Message.error('请先勾选合同模板!');
                state.generateContractBtn = true;
                return
            }
            const changeContentV =  props.changeContentDetailInfoVoInfo.getValue('changeContent');
            const changeStartDateTextV = props.changeContentDetailInfoVoInfo.getValue('changeStartDateText');
            if(!changeContentV || !changeStartDateTextV){
              _this.$Message.error('请先选择变更起始日和变更内容。');
                state.generateContractBtn = true;
                return
            }
            const baseInfoVoInfo = props.baseInfoRef.value._this.voInfo;
            const flowIdV = baseInfoVoInfo && baseInfoVoInfo.getValue('flowId'); // 流程编号
            const contractIdV = baseInfoVoInfo && baseInfoVoInfo.getValue('contractApplyId');
            const isStandardContractV = _this.voList.getValue('isStandardContract');
            if (!isStandardContractV) {
              _this.$Message.error('请选择是否标准合同！');
              state.generateContractBtn = true;
              return
            }
            props.saveWithoutValidate(true).then(res => {
              isStandardContractV && _this.$openLoading('生成合同...');
              isStandardContractV && _this.$rest.post('/assetchange/batchGenerateContract', {
                contractApplyId: contractIdV,
                requestNo: flowIdV, // 流程编号
                templateBaseFileDTOList: templates,
              }, null, 'after').then(res => {
                _this.$closeLoading();
                state.generateContractBtn = true;
                if (res.code === '00000000') {
                  _this.$Message.success('生成合同成功!');
                  signListRef.value.tableRefresh();
                } else {
                  _this.$Message.error(res?.message);
                }
              }).catch(err => {
                _this.$closeLoading();
                state.generateContractBtn = true;
                _this.$Message.error(err?.message);
                console.error(err);
              });
            })
          } else {
            _this.$Message.error(langData.base.appframe.common.saveFailed);
            state.generateContractBtn = true;
          }
        })
        .catch(error => {
          // 处理异常
          console.log('generateContract error:', error);
          state.generateContractBtn = true;
        })
    }
  }

  // 获取合同模版
  const getContractList= (t) => {
      const flowIdV = _this.voList && _this.voList.getValue('flowId');
      const changeContentV = props.changeContentDetailInfoVoInfo && props.changeContentDetailInfoVoInfo.getValue('changeContent')
      state.dataList=[];
      t && _this.$openLoading('刷新合同模版...');
      flowIdV && _this.$rest.post('/assetchange/getAllTemplate', {
        flowId: flowIdV || '',
        changeContent: changeContentV || ''
      }, undefined, 'after' )
        .then(res=>{
          if (res.code === '00000000') {
            state.dataList = res.data;
            contractTemplateTableRef.value && contractTemplateTableRef.value.refreshContract(res.data);
          } else {
            _this.$Message.error(res.msg);
          }
          _this.$closeLoading();
          setLoading(false);
        })
        .catch(err=>{
          _this.$closeLoading();
          setLoading(false);
          _this.$Message.error(`获取合同待选列表失败: ${err.message}`);
        });
  }

  const setLoading = (t) => {
    agreementInfoLoading.value = t;
  }

  const _render = () => {
    getContractList(); // 初始化 state.dataList
    const taskDefKey = props.param.workflowTask.taskDefKey;
    state.showRefreshBtn = props.isHistTaskPage ? !props.isHistTaskPage : ['ContractAssetChange01', 'ContractAssetChange03', 'ContractAssetChange03_2', 'ContractAssetChange03_3'].includes(taskDefKey);
    state.showGenerateBtn = props.isHistTaskPage ? !props.isHistTaskPage : ['ContractAssetChange01', 'ContractAssetChange03', 'ContractAssetChange03_2', 'ContractAssetChange03_3'].includes(taskDefKey);
    state.generateContractReadOnly = props.isHistTaskPage ? props.isHistTaskPage : !['ContractAssetChange01', 'ContractAssetChange03', 'ContractAssetChange03_2', 'ContractAssetChange03_3'].includes(taskDefKey);
    return (
      <div>
        <Spin spinning={agreementInfoLoading.value} tip={'刷新合同模版...'}>
          <DetailInfo
            dataFormId="assetchange-isStandardContract"
            formReady={formReady}
            dataReady={dataReady}
            saveMessageEnable={false}
            contextPath="after"
            reading={props.readOnly}
            params={{businessId: props.businessId}}
          />
          <ContractLayout generateContractEvent={generateContract} withSealList={true} withGenerateBtn={state.showGenerateBtn} withRefreshBtn={state.showRefreshBtn} refreshTemplateEvent={() => getContractList(true)} readOnly={state.generateContractReadOnly}>
            {{       
              templatetable: () => <ContractTemplateTable dataList={state.dataList} ref={contractTemplateTableRef} readOnly={props.readOnly} />,          
              contactlist: () => <ContractSignList changeContent = {props.changeContentDetailInfoVoInfo.getValue('changeContent')} baseInfoRef={props.baseInfoRef} signStatus='INIT,FAILED' ref={signListRef} isHistTaskPage={props.isHistTaskPage} readOnly={props.readOnly} param={props.param} />,
              seallist: () => <ContractSealList baseInfoRef={props.baseInfoRef} ref={sealListRef} readOnly={props.readOnly} isHistTaskPage={props.isHistTaskPage} param={props.param} />
            }}
          </ContractLayout>
        </Spin>
      </div>
    )
  }
  
  defineExpose({
    state,
    signListRef,
    sealListRef,
    _this,
    getContractList,
    setLoading
  })
  </script>
  