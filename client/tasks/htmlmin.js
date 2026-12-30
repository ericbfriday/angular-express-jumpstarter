'use strict';

// Minify HTML files with html-minifier-next
module.exports = function (grunt) {
  grunt.registerMultiTask('htmlmin', 'Minify HTML', function () {
    var files = this.files;
    var options = this.options();
    var done = this.async();

    import('html-minifier-next').then(function (minifier) {
      return Promise.all(files.map(function (file) {
        return minifier.minify(grunt.file.read(file.src[0]), options).then(function (html) {
          grunt.file.write(file.dest, html);
        });
      }));
    }).then(function (results) {
      grunt.log.writeln('Minified ' + results.length + ' files');
      done();
    }, done);
  });
};
