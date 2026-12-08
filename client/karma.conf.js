// Configuration Karma : celle d'Angular par défaut, plus un navigateur sans
// interface utilisable en conteneur / intégration continue (npm run test:ci).
module.exports = function (config) {
    config.set({
        basePath: '',
        frameworks: ['jasmine'],
        plugins: [
            require('karma-jasmine'),
            require('karma-chrome-launcher'),
            require('karma-jasmine-html-reporter'),
            require('karma-coverage'),
        ],
        client: {
            jasmine: {},
            clearContext: false,
        },
        jasmineHtmlReporter: {
            suppressAll: true,
        },
        coverageReporter: {
            dir: require('path').join(__dirname, './coverage/revision-japonais'),
            subdir: '.',
            reporters: [{type: 'html'}, {type: 'text-summary'}],
        },
        reporters: ['progress', 'kjhtml'],
        browsers: ['Chrome'],
        customLaunchers: {
            // Chrome dans un conteneur : le bac à sable n'y est pas disponible
            ChromeHeadlessCI: {
                base: 'ChromeHeadless',
                flags: ['--no-sandbox', '--disable-dev-shm-usage'],
            },
        },
        restartOnFileChange: true,
    });
};
