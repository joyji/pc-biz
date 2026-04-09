<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["param", 'readOnly']);
import OrgDeptmentTree from "./OrgDeptmentTree.vue";
import { useAppStore } from '@/stores/app'
import { cache } from "@amix/tools";
const store = useAppStore()
const activeTabId = store.activeTabId

const _this = getCurrentInstance().proxy;
const state = reactive({
  selectedKeys: [],
  selectedNames: []
})
let innovationApplyItem = [];

const role = ref('');

const openTaskInfo = (dataList,record) => {
  let userId = cache.getUser().id;
  const roles = _this.$cache.getUser().roles;
  let flag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0201' || item.code === 'R0105' || item.code === 'R0101' || item.code === 'R0109' || item.code === 'R0107' || item.code === 'R0406'
          || item.code === 'R0405' || item.code === 'R0403' || item.code === 'R0404' || item.code === 'R0402' || item.code === 'R0401' || item.code === 'R0106'
      ) flag = true
    })
  }

  dataList.invoke('getWorkflowProc', {id: record.id, flowType: record.flowType}).then((data) => {
      _this.$closeLoading()
      if (!data) {
        _this.$Message.error("获取创新项目管理申请流程出错！");
        return;
      }
      if (data.latestTasks && data.latestTasks.length > 0) {
        const task = data.latestTasks[0];
        const procInstId = data.procInstId;
        const procId = data.procId;
        if (userId === record.createdBy && 'presubmit' === record.processStatus) {
          // 发起岗位任务-打开处理
          _this.$flexTabs.open(`创新项目管理申请流程`, 'Pre/InnovaManager/InnovaManagerProcess', {
            record: {
              taskId: task.taskId,
              taskName: task.taskName,
              procInstId,
              procId: procInstId,
              procDefId: data.procDefId,
              pageParam: data.pageParam,
              taskDefKey: task.taskDefKey
            }, preId: props.param.__id
          });
        } else {
          _this.$flexTabs.open(`创新项目管理申请流程`, 'Common/Workflow/TaskProcess/HistTaskPage', {
            record: {
              procId: procId,
              objectNo: task.taskId,
            },
            contextPath: 'Pre'
            , preId: props.param.__id
          });
        }
      }
    }).catch((res) => {
      _this.$Message.error(res.message)
    })
};

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  let innovaApplyItem = _this.voinfo.getDictItems('applyItem');
  let data = _this.voinfo.getData();
  let signaDept = _this.voinfo.getValue('signaDept');
  let signaDeptname = _this.voinfo.getValue('signaDeptname');

  // 仅在初始状态下设置选中值，避免覆盖用户操作数据
  if (signaDept && state.selectedKeys.length === 0) {
    state.selectedKeys = signaDept.split(';');
  }
  if (signaDeptname && state.selectedNames.length === 0) {
    state.selectedNames = signaDeptname.split(';');
  }
  innovaApplyItem.forEach(item => {
    innovationApplyItem.push({"code": item.code, "name": item.name});
  });

  if (props.param.workflowTask.taskDefKey == 'InnovaManager01' && !props.readOnly) {
    _this.voinfo.setItemTemplate('applyItem', (text, record, i) => {
      return (
          <div class="application-matter-box">
            <Select
                style={{ flex: 1 }}
                options={innovationApplyItem}
                value={data.applyItem}
                showDefault={false}
                onChange={(value) => applyItemOnchange(value)}
                readOnly={props.readOnly}
            />

            <div class="down" onClick={downTemplateData} >下载模版</div>
          </div>
      )
    }); 
     _this.voinfo.setItemSuffix('relaTitle', () => {
      return <DataTablePicker params={{ id: props.param.ObjectId, flowType: props.param.ObjectType }}
        dataFormId="innova-RelaInnovaList" pageSize={10}
        title='关联流程'
        contextPath="pre"
        activeTabId={activeTabId}
        dataReady={(dataList) => {
          dataList.setColumnTemplate("procId",(text, record, i) => { 
             return (
                  <div>
                    <a onClick={() => openTaskInfo(dataList,record)}>{text}</a>
                  </div>
              )
          })
        }}
        onOk={(e, row) => {
          row && voinfo.setData({
            relaId: row.id,
            relaTitle: row.title,
          });
        }} />;
    });
    _this.voinfo.setItemSuffix('signaDeptname', () => {
      return (
          <Icon type="Icon-Form-SelectPopup-Nomal" onClick={()=>{
            _this.$openModal(<OrgDeptmentTree selectedKeys={state.selectedKeys} selectedNames={state.selectedNames}  />, {
              defaultButton: true,
              width: '40%',
              title: '会签部门',
              onOk: (modal, compnent, btn) => {
                // 判断已选数据主体，是否存在勾选的内容中
                let orgIds = compnent.getDataKey();
                let orgNames = compnent.getDataName();

                // rows.forEach(item => {
                //   // 待处理名称
                //   orgIds.push(item.orgId);
                //   orgNames.push(item.orgName);
                // });
                state.selectedKeys = orgIds;
                state.selectedNames = orgNames;
                _this.voinfo.setValue("signaDept", orgIds.join(';'));
                _this.voinfo.setValue("signaDeptname", orgNames.join(';'));
                modal.close();
              }
            })
          }} />
      )
    });
  }
  _this.voinfo.setValueReadonly('procDetail',true)


  _this.voinfo.setItemOnChange('bizType', (value) => bizTypeOnchange(value));
  _this.voinfo.setItemOnChange('bizDirectionSmall', (value) => bizDirectionSmallOnchange(value));
  _this.voinfo.setItemOnChange('bizDirectionBig', (value) => bizDirectionBigOnChange(value));
  initBizCat();

};

const dataReady = (voInfo) => {
  _this.voinfo = voInfo;
  changeSmallDict();
  changeSegDict();
}

const applyItemOnchange = (value) => {
  // 开户人保存字段
  _this.voinfo.setValue('applyItem', value);
}


//业务方向
const initBizCat = ()=>{
  if(props.readOnly){return;}
  //业务方向（大类）
  let bizDirectionBig = _this.voinfo.getValue('bizDirectionBig');
  //业务方向（小类）
  let bizDirectionSmall = _this.voinfo.getValue('bizDirectionSmall');
  //业务方向细分
  let bizDirectionSegmentation = _this.voinfo.getValue('bizDirectionSegmentation');

  let bigDict = _this.voinfo.getDictItems('bizDirectionBig');
  _this.voinfo.setItemDict('bizDirectionBig',()=>{
    return bigDict.filter(item => ['01', '02'].contains(item.code));
  })
  let smallDict = _this.voinfo.getDictItems('bizDirectionSmall');
  _this.smallDict = smallDict;
  let segDict = _this.voinfo.getDictItems('bizDirectionSegmentation');
  _this.segDict = segDict;
  //首次初始化要根据大类确定小类选择范围
  changeSmallDict();
  changeSegDict();
}


// bizDirectionBig 是定死01
const changeSmallDict=()=>{
  if(props.readOnly){return;}
  // let bizType = _this.voinfo.getValue('bizType');
  //	01 医疗普惠 | 02 创新普惠
  let bizDirectionBig = _this.voinfo.getValue('bizDirectionBig');

  if('01'==bizDirectionBig){
    _this.voinfo.setItemDict('bizDirectionSmall',()=>{
      return _this.smallDict.filter(item => ['0101', '0102', '0103', '0104', '0105', '0106', '0107', '0108', '0109'].contains(item.code));
    });
  }
  if('02'==bizDirectionBig){
    _this.voinfo.setItemDict('bizDirectionSmall',()=>{
      return _this.smallDict.filter(item => ['0201', '0202', '0203', '0204', '0205', '0206'].contains(item.code));
    });
  }
  // // 医疗普惠 直租 形回  新品回
  // // 医疗卫生服务 0101  ,生活美容 0102 , 宠物诊疗 0103 , 药械制造 0104 , CXO 0105 , 检验检测 0106 , 其他 0109
  // if('01'==bizDirectionBig
  //   &&('DIRECT_LEASE_MOV_DOM'==bizType||'DIRECT_LEASE_MOV_EXT'==bizType||'DIRECT_LEASE_IMMOV'==bizType||'FORMAL_BACK_LEASE_INVOICE'==bizType||'FORMAL_BACK_LEASE_NON_INVOICE'==bizType||'BACK_OF_NEW_LEASE_MOV'==bizType)){
  //   _this.voinfo.setItemDict('bizDirectionSmall',()=>{
  //       return _this.smallDict.filter(item => ['0101', '0102','0103','0104','0105','0106','0109'].contains(item.code));
  //   });
  // }
  // // 医疗普惠 回租
  // if('01'==bizDirectionBig
  //   &&('BACK_LEASE_MOV'==bizType||'BACK_LEASE_IMMOV'==bizType)){
  //   _this.voinfo.setItemDict('bizDirectionSmall',()=>{
  //       return _this.smallDict.filter(item => ['0101'].contains(item.code));
  //   });
  // }
  // //创新普惠 直租 形回 回租 新品回
  // //  金属加工 0201、塑胶加工 0202、纺织加工 0203、电子加工 0204、印刷包装 0205；其他 0206；
  // if('02'==bizDirectionBig
  //   &&('DIRECT_LEASE_MOV_DOM'==bizType||'DIRECT_LEASE_MOV_EXT'==bizType||'DIRECT_LEASE_IMMOV'==bizType||'BACK_LEASE_MOV'==bizType||'BACK_LEASE_IMMOV'==bizType||'FORMAL_BACK_LEASE_INVOICE'==bizType||'FORMAL_BACK_LEASE_NON_INVOICE'==bizType||'BACK_OF_NEW_LEASE_MOV'==bizType)){
  //   _this.voinfo.setItemDict('bizDirectionSmall',()=>{
  //       return _this.smallDict.filter(item => ['0201','0202','0203','0204','0205','0206'].contains(item.code));
  //   });
  // }
}

const changeSegDict =()=>{
  if(props.readOnly){return;}

    //业务方向（小类）
    let bizDirectionSmall = _this.voinfo.getValue('bizDirectionSmall');

  if(bizDirectionSmall === null || bizDirectionSmall === '' || bizDirectionSmall === undefined){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return [];
    });
  }

    //（1）若业务方向（小类）=生活美容，该自动自动反显“生美”；
    if('0102'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010201'].contains(item.code));
      });
    }
    //（2）若业务方向（小类）=宠物诊疗，该自动反显“宠物”；
    if('0103'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010301'].contains(item.code));
      });
    }
    //（3）若业务方向（小类）=其他，该自动反显“其他”；
    if('0109'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010901'].contains(item.code));
      });
    }
    //（4）若业务方向（小类）=医疗卫生服务，无默认值，手工选择，选项：口腔 010101、医美 010102、血透 010103、眼科 010104、康养 010105、皮肤病 010106、公立医院 010107、民营综合及其他 010108；
    if('0101'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010101','010102','010103','010104','010105','010106','010107','010108'].contains(item.code));
      });
    }
    //（5）业务方向（小类）=药械制造 0104，无默认值，展示选项：义齿加工厂010401、中药 010402、化药 010403、原料药 010404、中间体 010405、其他 010901 ；
    if('0104'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010401','010402','010403','010404','010405','010901'].contains(item.code));
      });
    }
    //（6）若业务方向（小类）=CXO 0105，无默认值，展示选项：CRO 010501、CDMO 010502、其他 010503；
    if('0105'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010501','010502','010503'].contains(item.code));
      });
    }
    //（7）若业务方向（小类）=检验检测 0106，无默认值，展示选项：环境 010601、食品 010602、其他 010603
    if('0106'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010601','010602','010603'].contains(item.code));
      });
    }
    //（8）若业务方向（小类）=医疗器械批发零售业 0107，无默认值，展示选项：口腔 010701、医美 010702、影像 010703、其他 010704 ；
    if('0107'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010701','010702','010703','010704'].contains(item.code));
      });
    }
    //（9）若业务方向（小类）=科学仪器批发零售业，该字段默认为“科学仪器批发零售业务”；
    if('0108'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010801'].contains(item.code));
      });
    }
    //（10）若业务方向（小类）=金属加工，业务方向（细分）=金属加工；
    if('0201'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020101'].contains(item.code));
      });
    }
    //（11）若业务方向（小类）=塑胶加工 020201，业务方向（细分）=塑胶加工；
    if('0202'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020201'].contains(item.code));
      });
    }
    //（12）若业务方向（小类）=纺织加工 ，业务方向（细分）=纺织加工；
    if('0203'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020301'].contains(item.code));
      });
    }
    //（13）若业务方向（小类）=电子加工、业务方向（细分）=电子加工；
    if('0204'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020401'].contains(item.code));
      });
    }
    //（14）若业务方向（小类）=印刷包装，业务方向（细分）=印刷包装；
    if('0205'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020501'].contains(item.code));
      });
    }
    //（15）若业务方向（小类）=其他，业务方向（细分）=其他；
    if('0206'==bizDirectionSmall){
      _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020601'].contains(item.code));
      });
    }
}

const bizTypeOnchange = (value) => {
  if(props.readOnly){return;}
  _this.voinfo.setValue('bizDirectionSmall',null);
  _this.voinfo.setValue('bizDirectionSegmentation',null);
  changeSmallDict();
}
const bizDirectionSmallOnchange = (value)=>{
  if(props.readOnly){return;}
  _this.voinfo.setValue('bizDirectionSegmentation',null);
  changeSegDict();
  changeSegDictValue();
}

const bizDirectionBigOnChange = (value)=>{
  let bizDirectionBig = _this.voinfo.getValue('bizDirectionBig');
  changeSmallDict();
  licenseDataInit();
  if(props.readOnly){return;}
  _this.voinfo.setValue('bizDirectionSmall',null);
  _this.voinfo.setValue('bizDirectionSegmentation',null);

}


const changeSegDictValue =()=>{
  if(props.readOnly){return;}
  //业务方向（小类）
  let bizDirectionSmall = _this.voinfo.getValue('bizDirectionSmall');
  //（1）若业务方向（小类）=生活美容，该自动自动反显“生美”；
  if('0102'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['010201'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation','010201');
  }
  //（2）若业务方向（小类）=宠物诊疗，该自动反显“宠物”；
  if('0103'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['010301'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation','010301');
  }
  //（3）若业务方向（小类）=其他，该自动反显“其他”；
  if('0109'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['010901'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation','010901');
  }
  //（4）若业务方向（小类）=医疗卫生服务，无默认值，手工选择，选项：口腔 30、医美 31、血透 6、眼科 7、康养 8、皮肤病 9、公立医院 10、民营综合及其他 11；
  if('0101'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['010101','010102','010103','010104','010105','010106','010107','010108'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation',null);
  }
  //（5）业务方向（小类）=药械制造 4，无默认值，展示选项：义齿加工厂12  、中药 13、化药 14、原料药 15、中间体 16、其他 34 ；
  if('0104'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['010401','010402','010403','010404','010405','010901'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation',null);
  }
  //（6）若业务方向（小类）=CXO 5，无默认值，展示选项：CRO 26、CDMO 27、其他34；
  if('0105'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['010501','010502','010503'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation',null);
  }
  //（7）若业务方向（小类）=检验检测 6，无默认值，展示选项：环境 17、食品 18、其他 34
  if('0106'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['010601','010602','010603'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation',null);
  }
  //（8）若业务方向（小类）=医疗器械批发零售业 7，无默认值，展示选项：口腔 30、医美 31、影像 19、其他 34 ；
  if('0107'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['010701','010702','010703','010704'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation',null);
  }
  //（9）若业务方向（小类）=科学仪器批发零售业，该字段默认为“科学仪器批发零售业务”；
  if('0108'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['010801'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation','010801');
  }
  //（10）若业务方向（小类）=金属加工，业务方向（细分）=金属加工；
  if('0201'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['020101'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation','020101');
  }
  //（11）若业务方向（小类）=塑胶加工 10，业务方向（细分）=塑胶加工；
  if('0202'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['020201'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation','020201');
  }
  //（12）若业务方向（小类）=纺织加工 ，业务方向（细分）=纺织加工；
  if('0203'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['020301'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation','020301');
  }
  //（13）若业务方向（小类）=电子加工、业务方向（细分）=电子加工；
  if('0204'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['020401'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation','020401');
  }
  //（14）若业务方向（小类）=印刷包装，业务方向（细分）=印刷包装；
  if('0205'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['020501'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation','020501');
  }
  //（14）若业务方向（小类）=印刷包装，业务方向（细分）=印刷包装；
  if('0206'==bizDirectionSmall){
    _this.voinfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['020601'].contains(item.code));
    });
    _this.voinfo.setValue('bizDirectionSegmentation','020601');
  }

}



const downTemplateData = () => {
  _this.$rest.download('/innovadevelopmanager/downloadTemplate', 'get' ,{},{},{},'pre');
}

const save = () => {
  return new Promise((resolve, reject) => {
    _this.voinfo.saveData()
      .then((res) => {
        resolve && resolve(res);
      })
      .catch((e) => {
        reject && reject(e);
      });
  });
};
const saveValidate = () => {
  _this.voinfo.saveWithoutValidate()
};
const getData = () => {
  return _this.voinfo.getData();
};

const getVoinfo = () => {
  return _this.voinfo;
};




const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="innova-InnovaProManagerInfo"
        contextPath="pre"
        reading={props.readOnly}
        params={{
          id: props.param.ObjectId
        }}
        formReady={formReady}
      />
    </div>
  );
};
defineExpose({ save,getData,getVoinfo, saveValidate });
</script>
<style lang='less'>
.application-matter-box{
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  .down {
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #0f56d5;
    border-radius: 2px;
    color: #fff;
    font-size: 13px;
    height: 30px;
    padding: 0 10px;
    margin-left: 10px;
    &:hover {
      background-color: #347ae3;
    }
  }
}
</style>