var express = require('express');
var path = require('path');
var logger = require('morgan');


var app = express();

app.use(logger('dev'));
app.use(express.static(path.resolve(process.cwd(), './'), {
    index: ['index.html']
}));

var server = app.listen(3100, function() {
    console.log('Example app listening 3100');
});