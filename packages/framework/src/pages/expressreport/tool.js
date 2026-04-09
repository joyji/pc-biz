/* eslint-disable */
const radioArr = [{
    value:'LATEST',
    label:'最新',
    bool:false,
},{
    value:'LASTYEAR',
    label:'上年同期',
    bool:false,
},{
    value:'LAST_YEAR_END',
    label:'上年年末',
    bool:false,
},{
    value:'THE_YEAR_BEFORE',
    label:'前年同期',
    bool:false,
},{
    value:'YEAR_BEFORE_END',
    label:'前年年末',
    bool:false,
},{
    value:'LAST_LATEST',
    label:'上期',
    bool:false,
},{
    value:'PREVIOUS_TWO_PERIODS',
    label:'上两期',
    bool:false,
},{
    value:'PREVIOUS_THREE_PERIODS',
    label:'上三期',
    bool:false,
},{
    value:'CURRENT_YEAR_BEGINNING',
    label:'本年年初',
    bool:false,
},];
const radioArr2 = [{
    value:'MR',
    label:'月报',
    bool:false,
},{
    value:'QR',
    label:'季报',
    bool:false,
},{
    value:'SYR',
    label:'半年报',
    bool:false,
},{
    value:'YR',
    label:'年报',
    bool:false,
}];
const OPTS = [
    {code:'PLUS',value:'+', bool:false},
    {code:'MINUS',value:'-', bool:false},
    {code:'STAR',value:'*', bool:false},
    {code:'DIV',value:'/', bool:false},
    {code:'ASSIGN',value:'=', bool:false},
    {code:'NE',value:'!=', bool:false},
    {code:'GE',value:'>=', bool:false},
    {code:'LE',value:'<=', bool:false},
    {code:'LT',value:'<', bool:false},
    {code:'GT',value:'>', bool:false},
    {code:'POWER',value:'^', bool:false},
    {code:'SYMBOLIC_AND',value:'&&', bool:false},
    {code:'SYMBOLIC_OR',value:'||', bool:false},
    {code:'ABS',value:'abs', bool:false},
    {code:'MOD',value:'%', bool:false},
    {code:'LBRANCE',value:'(', bool:false},
    {code:'RBRANCE',value:')', bool:false},
];
const _opts = ['^','%','|','||', '&', '&&','+','abs', '-', '*', '/', '=', '!','!=', '>=', '<=', '>', '<', '(', ')'];
const _optsCode = ['POWER','SYMBOLIC_AND','SYMBOLIC_OR','ABS','Math.abs','MOD','DIV', 'PLUS', 'MINUS', 'STAR', 'ASSIGN', 'NE', 'GE', 'LE', 'LT', 'GT', '(', ')'];
const radioFirst = ['LATEST','LASTYEAR','LAST_YEAR_END','THE_YEAR_BEFORE','YEAR_BEFORE_END'];

const remSpace = (str) => {
    return str.replace(/\s+/g,"");
};
const insertSelection = (position,exptV,value,activeTabN,bool) => {
    let _start, result;
    if(activeTabN){
        _start = exptV.slice(0,position._start) + activeTabN + '.' + value;
        result = _start + exptV.slice(position._start); 
    }else{
        _start = `${exptV.slice(0,position._start)}${bool ? '.' : ''}${value}`;
        result = _start + exptV.slice(position._start);
    }
    return {
        _expt:result,
        _start:_start
    };
};
const tabBCalc = (position,exptV, tabI) => {
    let result,cursor,_curV = remSpace(tabI);
    if(position._start !== exptV.length){
        const { _expt, _start } = insertSelection(position,exptV,_curV,'',true);
        result = _expt;
        cursor = _start;
    }else{
        result = `${exptV}.${_curV}`;
        cursor = result;
    }
    return {
        _expt:result,_start:cursor.length
    };
};
const tabBI = (preTabB, tabN) => {
    let _tabB = [], _tabIV;
    preTabB.forEach(element => {
        if(tabN === element.bodyK){
            _tabIV = element.bodyV;
            _tabB.push({...element,selected:true});
        }else{
            _tabB.push({...element,selected:false});
        }
    });
    return {_tabB,_tabIV};
};
const calcR1 = (position,exptV,R1,activeTabN) => {
    let result,cursor,_curV = remSpace(R1);
    if(!exptV){
        result = activeTabN + '.' + _curV;
        cursor = result;
    }else if(position._start !== exptV.length){
        const _lastChar = exptV[position._start - 1];
        if(_opts.includes(_lastChar)){
             const { _expt, _start } = insertSelection(position,exptV,_curV,activeTabN,true);
             result = _expt;
             cursor = _start;
        }else{
            const { _expt, _start } = insertSelection(position,exptV,_curV,'',true);
            result = _expt;
            cursor = _start;
        }
    }
    if(!result){
        const _lastChar = exptV[exptV.length - 1];
        if(_opts.includes(_lastChar)){
            result = exptV + activeTabN + '.' + _curV;
            cursor = result;
        }else{
            result = exptV + '.' + _curV;
            cursor = result;
        }
    }
    return {
        _expt:result,_start:cursor.length
    };
};
const calcR2 = (position,exptV,R2) => {
    let result,cursor,_curV = remSpace(R2);
    if(position._start !== exptV.length){
        const { _expt, _start } =  insertSelection(position,exptV,_curV,'',true);
        result = _expt;
        cursor = _start;
    }else{
        result = exptV + '.' + _curV;
        cursor = result;
    }
    return {
        _expt:result,_start:cursor.length
    };
};
const optCalc = (position,exptV, opt) => {
    let result,cursor,_curV = remSpace(opt);
    if(position._start !== exptV.length){
        const { _expt, _start } = insertSelection(position,exptV,_curV,'',false);
        result = _expt;
        cursor = _start;
    }else{
        result = exptV + _curV;
        cursor = result;
    }
    return {
        _expt:result,_start:cursor.length
    };
};
const matchItem = (itemV, tabHead, tabBody, bodyV, bodyK) => {
    let retCode;
    retCode = Number(itemV);
    if(!isNaN(retCode) && typeof retCode === 'number'){
        return `#{${retCode}`;
    }
    retCode = tabHead.filter(fit => remSpace(fit.tabV) === itemV);
    if(retCode.length > 0){
        // return retCode[0]['tabK'];
        return `${retCode[0]['fnastatClass']}.${retCode[0]['fnastatUnifiedCode']}`
    }
    retCode = radioArr.filter(fit => remSpace(fit.label) === itemV);
    if(retCode.length > 0){
        return retCode[0]['value'];
    }
    retCode = radioArr2.filter(fit => remSpace(fit.label) === itemV);
    if(retCode.length > 0){
        return retCode[0]['value'];
    }
    retCode = tabBody.filter(fit => remSpace(fit[bodyV]) === itemV);
    if(retCode.length > 0){
        return retCode[0][bodyK];
    }
    return retCode;
};
const obtainExptCode = (exptV, tabHead, tabBody, bodyV, bodyK) => {
    if(!exptV){
        return '';
    }
    let storeArr = '', tempItem = '', num = 0;
    for (const per of exptV) {
        num ++;
        if(_opts.includes(per)){
            if(per === '('){
                if(tempItem){
                    tempItem += per;
                }else{
                    storeArr += per;
                }
            }else if(per === ')'){
                if(tempItem){
                    //如若每个单项有多对括号---重构
                    if(!tempItem.includes(')') && tempItem.includes('(')){
                        const matchRet = matchItem(tempItem + per, tabHead, tabBody, bodyV, bodyK);
                        storeArr = storeArr + matchRet;
                        tempItem = '';
                    }else{
                        const matchRet = matchItem(tempItem, tabHead, tabBody, bodyV, bodyK);
                        storeArr = storeArr + matchRet + '}' + per;
                        tempItem = '';
                    }
                }else{
                    storeArr += per;
                }
            }else{
                if(tempItem){
                    const matchRet = matchItem(tempItem, tabHead, tabBody, bodyV, bodyK);
                    if(!!matchRet){
                        if(per === '%' && (!isNaN(Number(tempItem)) && typeof Number(tempItem) === 'number')){
                            storeArr = storeArr + '#{' + Number(tempItem)/100 + '}';
                            tempItem = '';
                        }else{
                            storeArr = storeArr + matchRet + '}' + per;
                            tempItem = '';
                        }
                    }else{
                        storeArr += per;
                    }
                }else{
                    storeArr += per;
                }
            }
        }else if(!_opts.includes(per)){
            if((!isNaN(Number(per)) && typeof Number(per) === 'number') || (per === '.' && tempItem && !isNaN(Number(tempItem[tempItem.length - 1])) && typeof Number(tempItem[tempItem.length - 1]) === 'number')){
                tempItem += per;
            }else{
                if(per === '.'){
                    const matchRet = matchItem(tempItem, tabHead, tabBody, bodyV, bodyK);
                    storeArr = storeArr + matchRet + '.';
                    tempItem = '';
                }else{
                    tempItem += per;
                    if(tempItem === 'abs'){
                        if(storeArr[storeArr.length - 2] + storeArr[storeArr.length - 1] === '#{'){
                            storeArr = storeArr.slice(0,storeArr.length - 2);
                        }
                        storeArr = storeArr + 'ABS';
                        tempItem = '';
                    }
                    if(storeArr[storeArr.length - 1] !== ')' && (!storeArr || _opts.includes(storeArr[storeArr.length - 1]))){
                        storeArr = storeArr + '#{';
                    }
                }
            }
            if(num === exptV.length){
                const matchRet = matchItem(tempItem, tabHead, tabBody, bodyV, bodyK);
                storeArr = storeArr + matchRet + '}';
                tempItem = '';
            }
        }
    }
    return storeArr;
};

export {
    radioArr, radioArr2, OPTS, tabBCalc,tabBI, calcR1, calcR2, optCalc, obtainExptCode
};
