<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["id"]);

const _this = getCurrentInstance().proxy;

const payerDataSource = [];
const compDataSource = [];
let userDataSource = [];
let contractDataSource = [];
let relationship = []

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.$rest.get(`/collection/custInbound/getPayerInfoList`, {}, null, 'after').then(results => {
    if (results.length > 0) {
      results.forEach((item, index, arr) => {
        payerDataSource.push({
          code: item.payer,
          name: item.payerName
        });
      })
      _this.voinfo.setItemDict('payer', () => payerDataSource);
    }
  });
  _this.voinfo.setItemOnChange('payer', (value) => payerChange(value));
  _this.$rest.get(`/collection/custInbound/getCompBasInfoList`, {}, null, 'after').then(results => {
    if (results.length > 0) {
      results.forEach((item, index, arr) => {
        compDataSource.push({
          code: item.gkCompanyTabId,
          name: item.corpName
        });
      })
      _this.voinfo.setItemDict('gkCompanyTabId', () => compDataSource);
    }
  });
  _this.voinfo.setItemOnChange('gkCompanyTabId', (value) => companyIdChange(value));
  _this.voinfo.setItemOnChange('followUserId', (value) => followUserChange(value));
  _this.voinfo.setItemOnChange('contractId', (value) => contractIdChange(value));
  _this.voinfo.setItemOnChange('relationCode', (value) => relationChange(value));

  _this.voinfo.addValidate('dateChange', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value && new Date(value) < Date.now() - 8.64e7) {
        resolve({
          passed: false,
          message: '日期选择不可早于当天日期！'
        })
      } else {
        resolve({ passed: true })
      }
    })
  });
};

const payerChange = (value) => {

  payerDataSource.forEach(item => {
    if (item.code === value) {
      _this.voinfo.setValue("payerName", item.name);
    }
  })
  _this.voinfo.setValue("contractNo", null);
  _this.voinfo.setValue('contractId', null);
  _this.voinfo.setItemDict('contractId', []);
  if (value) {
    _this.$rest.get(`/collection/custInbound/getContractInfoList/${value}`, {}, null, 'after').then(results => {
      contractDataSource = []
      if (results.length > 0) {
        results.forEach((item, index, arr) => {
          contractDataSource.push({
            code: item.contractId,
            name: item.contractNo
          });
        })
        _this.voinfo.setItemDict('contractId', () => contractDataSource);
      }
    });
  } else {
    _this.voinfo.setValue("payerName", null);
  }

}

const companyIdChange = (value) => {
  compDataSource.forEach(item => {
    if (item.code === value) {
      _this.voinfo.setValue("corpName", item.name);
    }
  })
  _this.voinfo.setValue("followUserName", null);
  _this.voinfo.setValue('followUserId', null);
  _this.voinfo.setItemDict('followUserId', []);
  if (value) {
    _this.$rest.get(`/collection/custInbound/getCompUserInfoList/${value}`, {}, null, 'after').then(results => {
      userDataSource = [];
      if (results.length > 0) {
        results.forEach((item, index, arr) => {
          userDataSource.push({
            code: item.gkUsersTabId,
            name: item.name
          });
        })
        _this.voinfo.setItemDict('followUserId', () => userDataSource);
      }
    });
  } else {
    _this.voinfo.setValue("corpName", null);
  }

}

const followUserChange = (value) => {
  if (value) {
    userDataSource.forEach(item => {
      if (item.code === value) {
        _this.voinfo.setValue("followUserName", item.name);
      }
    })
  } else {
    _this.voinfo.setValue("followUserName", null);
  }
}
const contractIdChange = (value) => {
  if (value) {
    contractDataSource.forEach(item => {
      if (item.code === value) {
        _this.voinfo.setValue("contractNo", item.name);
      }
    })
  } else {
    _this.voinfo.setValue("contractNo", null);
  }

}

const relationChange = (value) => {
  relationship.forEach(item => {
    if (item.code === value) {
      _this.voinfo.setValue("relation", item.name);
    }
  })
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  const gkCompanyTabId = _this.voinfo.getValue("gkCompanyTabId");
  const followUserId = _this.voinfo.getValue("followUserId");
  const payer = _this.voinfo.getValue("payer");
  const contractId = _this.voinfo.getValue("contractId");
  relationship = _this.voinfo.getDictItems('relationCode');
  relationship.forEach(item => {
    if (item.name === _this.voinfo.getValue("relation")) {
      _this.voinfo.setValue("relationCode", item.code);
    }
  })
  if (gkCompanyTabId) {
    _this.$rest.get(`/collection/custInbound/getCompUserInfoList/${gkCompanyTabId}`, {}, null, 'after').then(results => {
      if (results.length > 0) {
        results.forEach((item, index, arr) => {
          userDataSource.push({
            code: item.gkUsersTabId,
            name: item.name
          });
        })
        _this.voinfo.setItemDict('followUserId', () => userDataSource);
      }
    });
    _this.voinfo.setValue("followUserId", followUserId);
  }
  if (payer) {
    _this.$rest.get(`/collection/custInbound/getContractInfoList/${payer}`).then(results => {
      if (results.length > 0) {
        results.forEach((item, index, arr) => {
          contractDataSource.push({
            code: item.contractId,
            name: item.contractNo
          });
        })
        _this.voinfo.setItemDict('contractId', () => contractDataSource);
      }
    });
    _this.voinfo.setValue("contractId", contractId);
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
const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="collection-CustInboundEditInfo" formReady={formReady} contextPath="after"
        dataReady={dataReady}
        params={{ id: props.id }} />
    </div>
  );
};
defineExpose({ save });
</script>
