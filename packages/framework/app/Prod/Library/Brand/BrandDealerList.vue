<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import {DataTable, Fieldset,Upload, Message} from "@amix/components";
import DealerList from '../../BrandDealer/Detail/DealerList.vue'
let _this  = getCurrentInstance().proxy;
const props = defineProps(['brandId','saveInfo']);
_this.voListMaintainList = {}

const formReady = (voList) => {
  _this.voList = voList;
  voList.addButton([
    {
      name: "添加经销商",
      type: "primary",
      onClick: addDealer,
    }
  ]);
  _this.voList.setColumnTemplate('grantDueDate', (text, record, i) => {
    return (
        <DatePicker
            value={text}
            onChange={ (v) => updateGrantDueDate(record.brandDealerId,v)}
        />
    );
  });
  _this.voList.setColumnTemplate('authCertName', (text, record, i) => {
    let fileList = undefined
    if(record.authCertUrl&&record.authCertUrl.value){
      fileList = JSON.parse(record.authCertUrl.value)
      return (<div>
            {fileList.map(item=>{
              return <div>
                <a onClick={() => lastBaseFileOpen(item)}>{item.auth_cert_name}</a>
                <Icon onClick={() => deleteFile(item.file_id)} type={'gy-delete'}></Icon>

              </div>
            })}

          </div>
      )
    }else{
      return  <div></div>
    }

  });
  _this.voList.setColumnTemplate('operation', (text, record, i) => {

    return <div>
       <Upload contextPath={'Cust'}
                  classType={'link'}
                  name={'上传'}
                  action={`/supp/contract/uploadFile/1`}
                  showProgress={false}
                  onChange={(fileStatus,ret)=>uploadFile(fileStatus,ret,record.brandDealerId)}
              />
      <a onClick={() => deleteBrandDealer(record)}>删除</a>
    </div>;
  });
};

const lastBaseFileOpen =(record) =>{
  _this.$previewDocument({fileId:record.auth_cert_url,fileName:record.auth_cert_name})
}

const deleteFile=(fileId)=>{
  _this.voList.invoke('deleteFile',{fileId}).then(() => {
    _this.voList.refresh();
  }).catch(e=>{
    _this.$Message.error(e.message)
  })
}

const uploadFile = (fileStatus,ret,brandDealerId) => {
  if (fileStatus === 'done') {
    _this.voList.invoke('uploadFile',
        {brandDealerId,
          authCertUrl:ret.response.data.baseFileId,
          authCertName:ret.response.data.baseFileName
        }
    ).then(() => {
      _this.voList.refresh();
    }).catch(e=>{
      _this.$Message.error(e.message)
    })
    _this.$closeLoading()
  }
  if(fileStatus==='error'){
    _this.$closeLoading()
  }
  if(fileStatus==='uploading'){
    _this.$openLoading('上传中...')
  }
}

const updateGrantDueDate = (id,value) => {
  _this.voList.invoke("updateGrantDueDate", { id,value }).then((value) => {
    tableRefresh();
  }).catch((err) => {
    _this.$Message.error(err.message);
  });
}

const deleteBrandDealer = (record) => {
  _this.$Modal.confirm({
    title: '确认删除',
    content: '确定要删除吗？',
    onOk: () => {
      _this.voList.deleteRows([record])
      tableRefresh();
    },
    onCancel: () => {
    }
  })
}

const baseFileOpen =(text, record, i) =>{
  _this.$previewDocument({fileId:record.authCertUrl,fileName:record.authCertUrl})

  // const baseFileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.authCertUrl}`,{},'config');
  // _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.authCertUrl}`, `ShowCase/Office/PDFViewerCase`, {
  //   url: baseFileUrl
  // });
}

const addDealer = () => {
  _this.$openModal(<DealerList brandId={props.brandId}/>, {
    title,
    defaultButton: true,
    title:'添加经销商',
    onOk: (modal, component, but) => {
      // 这里面的保存方法，看一下怎么使用
      component.dealerListSave((rows) => {
        props.saveInfo().then((value) => {
          _this.voList.invoke("addBrandDealer", { data:rows,brandId:props.brandId }).then((value) => {
            tableRefresh();
          }).catch((err) => {
            _this.$Message.error(err.message);
          });
          modal.close();
        }).catch((err) => {
          // _this.$Message.error("请完善品牌信息");
          modal.close();
        });
      })
    },
    onCancel: (modal, component) => {
    }
  })
};


const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
      <Fieldset legend={"品牌经销商"}>
        <DataTable
            dataFormId="brand-BrandDealerList"
            formReady={formReady}
            params={{ brandId : props.brandId}}
            pageSize={15}
            contextPath={'Prod'}
            majorKey="brandDealerId"
        />
      </Fieldset>
  );
};
</script>

<style lang="less"></style>
