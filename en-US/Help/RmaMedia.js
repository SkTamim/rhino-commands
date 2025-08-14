////////////////////////////////////////////////////////////////////////
// This file contains javascript functions that are used to link to
// external images and flash shockwave (.swf) files from inside a chm
// file.
// By using external resources, the multi-language installation size can
// be decreased by 100s of megabytes in size since all the localized
// Rhino chm files use the same set of image/swf resources. 
////////////////////////////////////////////////////////////////////////

////////////////////////////////////////////////////////////////////////////////////////
//
// From AC_OETags.js in Adobe's flash player detection kit
// http://www.adobe.com/products/flashplayer/download/detection_kit/ 
//
// Flash Player Version Detection - Rev 1.6
// Detect Client Browser type
// Copyright(c) 2005-2006 Adobe Macromedia Software, LLC. All rights reserved.
var isIE = (navigator.appVersion.indexOf("MSIE") != -1) ? true : false;
var isWin = (navigator.appVersion.toLowerCase().indexOf("win") != -1) ? true : false;
var isOpera = (navigator.userAgent.indexOf("Opera") != -1) ? true : false;

function ControlVersion() {
  var version;
  var axo;
  var e;

  // NOTE : new ActiveXObject(strFoo) throws an exception if strFoo isn't in the registry

  try {
    // version will be set for 7.X or greater players
    axo = new ActiveXObject("ShockwaveFlash.ShockwaveFlash.7");
    version = axo.GetVariable("$version");
  } catch (e) {
  }

  if (!version) {
    try {
      // version will be set for 6.X players only
      axo = new ActiveXObject("ShockwaveFlash.ShockwaveFlash.6");

      // installed player is some revision of 6.0
      // GetVariable("$version") crashes for versions 6.0.22 through 6.0.29,
      // so we have to be careful. 

      // default to the first public version
      version = "WIN 6,0,21,0";

      // throws if AllowScripAccess does not exist (introduced in 6.0r47)		
      axo.AllowScriptAccess = "always";

      // safe to call for 6.0r47 or greater
      version = axo.GetVariable("$version");

    } catch (e) {
    }
  }

  if (!version) {
    try {
      // version will be set for 4.X or 5.X player
      axo = new ActiveXObject("ShockwaveFlash.ShockwaveFlash.3");
      version = axo.GetVariable("$version");
    } catch (e) {
    }
  }

  if (!version) {
    try {
      // version will be set for 3.X player
      axo = new ActiveXObject("ShockwaveFlash.ShockwaveFlash.3");
      version = "WIN 3,0,18,0";
    } catch (e) {
    }
  }

  if (!version) {
    try {
      // version will be set for 2.X player
      axo = new ActiveXObject("ShockwaveFlash.ShockwaveFlash");
      version = "WIN 2,0,0,11";
    } catch (e) {
      version = -1;
    }
  }

  return version;
}

// JavaScript helper required to detect Flash Player PlugIn version information
function GetSwfVer() {
  // NS/Opera version >= 3 check for Flash plugin in plugin array
  var flashVer = -1;

  if (navigator.plugins != null && navigator.plugins.length > 0) {
    if (navigator.plugins["Shockwave Flash 2.0"] || navigator.plugins["Shockwave Flash"]) {
      var swVer2 = navigator.plugins["Shockwave Flash 2.0"] ? " 2.0" : "";
      var flashDescription = navigator.plugins["Shockwave Flash" + swVer2].description;
      var descArray = flashDescription.split(" ");
      var tempArrayMajor = descArray[2].split(".");
      var versionMajor = tempArrayMajor[0];
      var versionMinor = tempArrayMajor[1];
      var versionRevision = descArray[3];
      if (versionRevision == "") {
        versionRevision = descArray[4];
      }
      if (versionRevision[0] == "d") {
        versionRevision = versionRevision.substring(1);
      } else if (versionRevision[0] == "r") {
        versionRevision = versionRevision.substring(1);
        if (versionRevision.indexOf("d") > 0) {
          versionRevision = versionRevision.substring(0, versionRevision.indexOf("d"));
        }
      }
      var flashVer = versionMajor + "." + versionMinor + "." + versionRevision;
      alert("flashVer=" + flashVer);
    }
  }
  // MSN/WebTV 2.6 supports Flash 4
  else if (navigator.userAgent.toLowerCase().indexOf("webtv/2.6") != -1) flashVer = 4;
  // WebTV 2.5 supports Flash 3
  else if (navigator.userAgent.toLowerCase().indexOf("webtv/2.5") != -1) flashVer = 3;
  // older WebTV supports Flash 2
  else if (navigator.userAgent.toLowerCase().indexOf("webtv") != -1) flashVer = 2;
  else if (isIE && isWin && !isOpera) {
    flashVer = ControlVersion();
  }
  return flashVer;
}

// When called with reqMajorVer, reqMinorVer, reqRevision returns true if that version or greater is available
function DetectFlashVer(reqMajorVer, reqMinorVer, reqRevision) {
  versionStr = GetSwfVer();
  if (versionStr == -1) {
    return false;
  } else if (versionStr != 0) {
    if (isIE && isWin && !isOpera) {
      // Given "WIN 2,0,0,11"
      tempArray = versionStr.split(" "); 	// ["WIN", "2,0,0,11"]
      tempString = tempArray[1]; 		// "2,0,0,11"
      versionArray = tempString.split(","); // ['2', '0', '0', '11']
    } else {
      versionArray = versionStr.split(".");
    }
    var versionMajor = versionArray[0];
    var versionMinor = versionArray[1];
    var versionRevision = versionArray[2];

    // is the major.revision >= requested major.revision AND the minor version >= requested minor
    if (versionMajor > parseFloat(reqMajorVer)) {
      return true;
    } else if (versionMajor == parseFloat(reqMajorVer)) {
      if (versionMinor > parseFloat(reqMinorVer))
        return true;
      else if (versionMinor == parseFloat(reqMinorVer)) {
        if (versionRevision >= parseFloat(reqRevision))
          return true;
      }
    }
    return false;
  }
}



function WriteVideoData(div, swf_width, swf_height, path)
{
  var text = '<object x-maintain-ratio=TRUE\n';
  text += '  classid="CLSID:d27cdb6e-ae6d-11cf-96b8-444553540000"\n';
  text += '  codebase="http://download.macromedia.com/pub/shockwave/cabs/flash/swflash.cab#version=4,0,12,0"\n';
  text += '  type="application/x-oleobject"\n';
  text += '  standby="Loading multimedia control..."\n';
  text += '  style="width: ' + swf_width + 'px;\n';
  text += '         height: ' + swf_height + 'px;\n';
  text += '         border-left-style: Solid;\n';
  text += '         border-left-width: 1px;\n';
  text += '         border-right-style: Solid;\n';
  text += '         border-right-width: 1px;\n';
  text += '         border-top-style: Solid;\n';
  text += '         border-top-width: 1px;\n';
  text += '         border-bottom-style: Solid;\n';
  text += '         border-bottom-width: 1px;\n';
  text += '         border-left-color: #c0c0c0;\n';
  text += '         border-right-color: #c0c0c0;\n';
  text += '         border-top-color: #c0c0c0;\n';
  text += '         border-bottom-color: #c0c0c0;\n';
  text += '         float: none;"\n';
  text += '  width=' + swf_width +'\n';
  text += '  height=' + swf_height +'>\n';
  text += '<param name="movie" value="' + path + '">\n';
  text += '<param name="quality" value="high" >\n';
//  text += '<param name="wmode" value="opaque" />\n';
//  text += '<param name="swfversion" value="6.0.65.0"/>\n';

  text += '<embed x-maintain-ratio=TRUE\n';
  text += '  src="' + path + '"\n';
  text += '  alt="Loading multimedia control..."\n';
  text += '  pluginspage="http://www.macromedia.com/shockwave/download/index.cgi?P1_Prod_Version=ShockwaveFlash"\n';
  text += '  type="application/x-shockwave-flash"\n';
  text += '  controller=false\n';
  text += '  ShowControls=0\n';
  text += '  style="width: ' + swf_width + 'px;\n';
  text += '         height: ' + swf_height + 'px;\n';
  text += '  border-left-style: Solid;\n';
  text += '  border-left-width: 1px;\n';
  text += '  border-right-style: Solid;\n';
  text += '  border-right-width: 1px;\n';
  text += '  border-top-style: Solid;\n';
  text += '  border-top-width: 1px;\n';
  text += '  border-bottom-style: Solid;\n';
  text += '  border-bottom-width: 1px;\n';
  text += '  border-left-color: #c0c0c0;\n';
  text += '  border-right-color: #c0c0c0;\n';
  text += '  border-top-color: #c0c0c0;\n';
  text += '  border-bottom-color: #c0c0c0;\n';
  text += '  float: none;"\n';
  text += '  width=' + swf_width +'\n';
  text += '  height=' + swf_height + '>\n';
  text += '</embed></object>\n';
  div.innerHTML = text;
}

// 32-bit windows, 32-bit browser: returns false
// 64-bit windows, 32-bit browser: returns false
// 64-bit windows, 64-bit browser: returns true
function isWin64Browser()
{
  return navigator.userAgent.indexOf("Win64") > -1;
}

function showVideo(img_div, swf_width, swf_height, swf_path)
{
  //if( isWin64Browser() && !DetectFlashVer(8,0,0) )
  //{
  //  alert("You need a 64-bit flash player in order to view videos.\n\nFor more information, visit:  http://rhino3d.com/flash64");
  //}
  //else
  //{
    var img_and_video_div = img_div.parentElement;
    var video_div = img_and_video_div.childNodes[1];
  
    img_div.style.display = 'none';
    WriteVideoData(video_div, swf_width, swf_height, swf_path);
    video_div.style.display = 'inline';
  
    var video = video_div.childNodes[0];
    video.play();
  //}
}

// Summary: Write HTML to display an external shockwave flash file (swf)
// Parameters:
//   swf_filename: [in] relative path to the swf file
function RhEmbedFlash(swf_filename, swf_width, swf_height)
{
  // get the path to the current html file
  var substr_start, substr_end;
  
  // some voodoo to trim of the prefix of the href.
  var ra, a;
  ra = /:/;
  a = location.href.search(ra);
  if (a == 2){ 
   substr_start = 14;} 
  else{ 
   substr_start = 7;} 
  
  substr_end = location.href.lastIndexOf("\\");
  
  var path;
  path = location.href.substring( substr_start, substr_end );
  
  // path now points to the directory that the CHM file is located in
  path = path.substring( 0, path.lastIndexOf("\\") ); 
  path = path.substring( 0, path.lastIndexOf("\\") );
  if ( path == "" )
    path = "..\\..\\..\\HelpMedia\\Animations";
  else
    path += "\\HelpMedia\\Animations";
  path += "\\"+ swf_filename;
  path = path.replace(/%20/g, " "); 

  var image_path;
  image_path = path.substring(0,path.length-4) + ".png";

  //uncomment the following line if you want to print the path for debugging
  //document.write('image path = ' + image_path + '<br>');
  //document.write('path = ' + path + '<br>');
  //return;
  path = path.replace(/\\/g,"\\\\");

  document.write('<span id="img_and_video"><span id="img" onClick="showVideo(this,'+swf_width+','+ swf_height+', \''+path+'\');" style="cursor:pointer">');  
  document.write('<img src="' + image_path + '" height='+swf_height+' width='+swf_width+' style="border: 1px #C0C0C0 solid"/>');
  document.write('</span>');
  document.write('<span style="display:none" id="video">');
  document.write('</span></span>');
} 


// Summary: Write HTML to display an external image file
// Parameters:
//   image_filename: [in] relative path to the image file
function RhEmbedImage(image_filename) {
  // get the path to the current html file
  var substr_start, substr_end;

  // some voodoo to trim of the prefix of the href.
  var ra, a;
  ra = /:/;
  a = location.href.search(ra);
  if (a == 2) {
    substr_start = 14;
  }
  else {
    substr_start = 7;
  }

  substr_end = location.href.lastIndexOf("\\");

  var path;
  path = location.href.substring(substr_start, substr_end);

  // path now points to the directory that the CHM file is located in
  path = path.substring(0, path.lastIndexOf("\\"));
  path = path.substring(0, path.lastIndexOf("\\"));
  if (path == "")
  {
    //stand-alone htm file
    var help_index;
    help_index = location.href.lastIndexOf("/Help/");
    var relative_index;
    relative_index = location.href.indexOf("/", help_index+1);
    path += "..\\";
    while(relative_index>0)
    {
      path += "..\\";
      relative_index = location.href.indexOf("/", relative_index+1);
    }
  }

  path += "\\HelpMedia\\";
  path += image_filename;
  path = path.replace(/%20/g, " ");
  document.write('<img src="' + path + '"/>');
}