'use strict';

var sharp = require('sharp');

// Compress PNG files without loss, copy other images as they are
module.exports = function (grunt) {
  grunt.registerMultiTask('imagemin', 'Compress images', function () {
    var done = this.async();

    Promise.all(this.files.map(function (file) {
      var original = grunt.file.read(file.src[0], {encoding: null});
      var isPng = /\.png$/i.test(file.src[0]);
      var output = isPng ?
        sharp(original).png({compressionLevel: 9, adaptiveFiltering: true}).toBuffer() :
        Promise.resolve(original);

      return output.then(function (compressed) {
        var best = compressed.length < original.length ? compressed : original;
        grunt.file.write(file.dest, best);
        grunt.log.writeln(file.dest + ' ' + original.length + ' B -> ' + best.length + ' B');
      });
    })).then(function () {
      done();
    }, done);
  });
};
