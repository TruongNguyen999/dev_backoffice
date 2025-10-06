const Dotenv = require('dotenv-webpack');
const path = require('path');

module.exports = (config, options) => {
  console.log('Using custom webpack configuration for Nx project:', __dirname);

  // Thêm Dotenv plugin
  config.plugins.push(
    new Dotenv({
      path: path.resolve(__dirname, './.env'),
      systemvars: true,
    })
  );

  // Đường dẫn gốc của workspace (2 level up từ apps/backoffice)
  const workspaceRoot = path.resolve(__dirname, '../../');
  const appRoot = path.resolve(__dirname, './');
  const srcRoot = path.resolve(__dirname, './src');
  
  console.log('Workspace root:', workspaceRoot);
  console.log('App root:', appRoot);
  console.log('Source root:', srcRoot);

  // Tìm và cấu hình less-loader
  const lessRule = config.module.rules.find(rule =>
    rule.test && rule.test.toString().includes('.less')
  );

  if (lessRule) {
    console.log('Found LESS rule, configuring less-loader for webpack 4...');
    
    lessRule.use.forEach(loader => {
      if (loader.loader && loader.loader.includes('less-loader')) {
        console.log('Configuring less-loader options...');
        
        // Cấu hình cho less-loader 6.x (tương thích với webpack 4)
        loader.options = {
          ...loader.options,
          lessOptions: {
            ...(loader.options.lessOptions || {}),
            javascriptEnabled: true,
            // Bỏ phần paths
            // paths: [...],  // Đã bỏ khỏi đây
            // Modular imports
            modifyVars: {
              // Thêm các biến LESS tùy chỉnh nếu cần
            },
            // Bật strict math cho LESS
            strictMath: false,
            // Bật strict units
            strictUnits: false,
             math: 'always'
          },
          // Tùy chọn cho webpack 4
          sourceMap: options.configuration !== 'production'
        };
      }
    });
  } else {
    console.log('No existing LESS rule found, adding custom rule...');
    
    // Thêm custom LESS rule cho webpack 4
    config.module.rules.push({
      test: /\.less$/,
      use: [
        'style-loader',
        {
          loader: 'css-loader',
          options: {
            sourceMap: options.configuration !== 'production'
          }
        },
        {
          loader: 'less-loader',
          options: {
            lessOptions: {
              javascriptEnabled: true,
              // Bỏ paths
              // paths: [...],  // Đã bỏ khỏi đây
              strictMath: false,
              strictUnits: false,
            },
            
            sourceMap: options.configuration !== 'production'
          }
        }
      ]
    });
  }

  // Thêm alias cho imports trong Nx workspace
  config.resolve = config.resolve || {};
  config.resolve.alias = {
    ...config.resolve.alias,
    '@': srcRoot,
    '@styles': path.resolve(srcRoot, 'styles')
  };

  return config;
};
