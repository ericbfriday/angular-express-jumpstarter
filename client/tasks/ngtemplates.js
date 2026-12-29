'use strict';

// Minify the AngularJS templates, write them as one $templateCache script
// and add that script to a usemin block
module.exports = function (grunt) {
  grunt.registerMultiTask('ngtemplates', 'Compile AngularJS templates for $templateCache', function () {
    var file = this.files[0];
    var options = this.options();
    var done = this.async();

    import('html-minifier-next').then(function (minifier) {
      return Promise.all(file.src.map(function (url) {
        var html = grunt.file.read(file.cwd + '/' + url);
        return minifier.minify(html, options.htmlmin).then(function (template) {
          return '  $templateCache.put(' + JSON.stringify(url) + ', ' + JSON.stringify(template) + ');\n';
        });
      }));
    }).then(function (templates) {
      grunt.file.write(file.dest,
        'angular.module(' + JSON.stringify(options.module) + ').run([\'$templateCache\', function ($templateCache) {\n' +
        '  \'use strict\';\n' + templates.join('') + '}]);\n');

      var concat = grunt.config('concat.generated');
      var block = concat.files.filter(function (target) {
        return target.dest.replace(/\\/g, '/').endsWith('/' + options.usemin);
      })[0];
      if (!block) {
        throw new Error('No usemin block found for ' + options.usemin);
      }
      block.src.push(file.dest);
      grunt.config('concat.generated', concat);

      grunt.log.writeln('Added ' + templates.length + ' templates to ' + options.usemin);
      done();
    }).catch(done);
  });
};
