'use strict';

const express = require('express');
const app = require('./src/app');
const { bootstrap } = require('./src/models');

let ready;
const server = express();

server.use(async (req, res, next) => {
  try {
    ready ||= bootstrap();
    await ready;
    next();
  } catch (error) {
    ready = null;
    next(error);
  }
});
server.use(app);

module.exports = server;
