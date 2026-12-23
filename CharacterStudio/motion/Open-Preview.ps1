param([string]$Page = (Join-Path $PSScriptRoot 'review\hood-002.forward-jump.html'))
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore,PresentationFramework,WindowsBase
$source = [IO.File]::ReadAllText($Page)
$mark = 'const pack='
$begin = $source.IndexOf($mark) + $mark.Length
$end = $source.IndexOf(', A=pack.data',$begin)
$package = $source.Substring($begin,$end-$begin) | ConvertFrom-Json
$data = $package.data
function Read-PreviewBitmap([string]$Encoded) {
    $stream = New-Object IO.MemoryStream(,[Convert]::FromBase64String($Encoded))
    $im = New-Object Windows.Media.Imaging.BitmapImage
    $im.BeginInit()
    $im.CacheOption = 'OnLoad'
    $im.StreamSource = $stream
    $im.EndInit()
    $im.Freeze()
    $stream.Dispose()
    return $im
}
function Get-PreviewCells($Atlas) {
    $w,$h=$data.cell
    for($i=0;$i -lt $data.cels.Count;$i++){
        $box = [Windows.Int32Rect]::new(($i % $data.columns)*$w,[Math]::Floor($i/$data.columns)*$h,$w,$h)
        $bitmap=[Windows.Media.Imaging.CroppedBitmap]::new($Atlas,$box)
        $bitmap.Freeze()
        $bitmap
    }
}
$art = @(Get-PreviewCells (Read-PreviewBitmap $package.art))
$fx = @(Get-PreviewCells (Read-PreviewBitmap $package.fx))
$xml = [xml]@'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" Title="Action Study - Forward Jump" Width="576" Height="314" WindowStyle="None" ResizeMode="NoResize" AllowsTransparency="True" Topmost="True" Background="#01000000" ShowInTaskbar="True" UseLayoutRounding="True">
 <Window.Resources><Style TargetType="Button">
 <Setter Property="Foreground" Value="#ECEFF3"/><Setter Property="Background" Value="#344757"/><Setter Property="BorderThickness" Value="0"/><Setter Property="MinWidth" Value="39"/><Setter Property="Margin" Value="2,0"/><Setter Property="Padding" Value="8,4"/><Setter Property="Cursor" Value="Hand"/>
 </Style></Window.Resources>
 <Viewbox><Canvas Width="576" Height="314" RenderOptions.BitmapScalingMode="NearestNeighbor">
   <Image Name="Street" Width="576" Height="272" Visibility="Hidden"/>
   <Ellipse Name="Floor" Height="10" Fill="#72061322" Visibility="Hidden" Canvas.Top="240"/>
   <Image Name="Trail" Width="192" Height="192" Opacity=".68"/>
   <Image Name="Actor" Width="192" Height="192"/>
   <Border Canvas.Top="274" Canvas.Left="94" Background="#F0172634" CornerRadius="10" Padding="7,5">
     <StackPanel Orientation="Horizontal">
      <TextBlock Foreground="#B6E7D8" FontSize="12" VerticalAlignment="Center" Margin="5,0,7,0" Text="&#x283F;  &#x524D;&#x8DF3;  288 px"/>
      <Button Name="BG" Content="&#x8857;&#x666F;"/>
      <Button Name="Play" Content="&#x6682;&#x505C;"/>
      <Button Name="Rate" Content="1x"/>
      <Button Name="Zoom" Content="&#x653E;&#x5927;"/>
      <Button Name="CloseBtn" Content="&#x2715;"/>
     </StackPanel>
   </Border>
 </Canvas></Viewbox>
</Window>
'@
$win=[Windows.Markup.XamlReader]::Load((New-Object Xml.XmlNodeReader $xml))
foreach($n in 'Street','Floor','Trail','Actor','BG','Play','Rate','Zoom','CloseBtn'){
    Set-Variable -Name ('ui'+$n) -Value $win.FindName($n)
}
$uiStreet.Source = Read-PreviewBitmap $package.scene
$area=[Windows.SystemParameters]::WorkArea
$win.Left=[Math]::Max($area.Left,$area.Right-$win.Width-50)
$win.Top=[Math]::Max($area.Top,$area.Bottom-$win.Height-60)
$clock=[Diagnostics.Stopwatch]::StartNew()
$state=@{ t=-24.0;prev=0.0;speed=1.0;run=$true;index=-1 }
$win.Add_MouseLeftButtonDown({if ($_.ButtonState -eq 'Pressed'){$win.DragMove()}})
$win.Add_KeyDown({if ($_.Key -eq 'Escape'){$win.Close()}})
$uiCloseBtn.Add_Click({$win.Close()})
$uiBG.Add_Click({
    if ($uiStreet.Visibility -eq 'Visible'){$uiStreet.Visibility='Hidden';$uiFloor.Visibility='Hidden';$uiBG.Content='街景'}
    else{$uiStreet.Visibility='Visible';$uiFloor.Visibility='Visible';$uiBG.Content='透明'}
})
$uiRate.Add_Click({
    if ($state.speed -eq 1){$state.speed=.5}elseif($state.speed -eq .5){$state.speed=.2}else{$state.speed=1.0}
    $uiRate.Content=[string]$state.speed+'x'
})
$uiPlay.Add_Click({$state.run=!$state.run;if($state.run){$uiPlay.Content='暂停'}else{$uiPlay.Content='播放'}})
$uiZoom.Add_Click({
    if($win.Width -eq 576){$win.Width=864;$win.Height=471;$uiZoom.Content='缩小'}
    else{$win.Width=576;$win.Height=314;$uiZoom.Content='放大'}
    $win.Left=[Math]::Max($area.Left,[Math]::Min($area.Right-$win.Width,$win.Left))
    $win.Top=[Math]::Max($area.Top,[Math]::Min($area.Bottom-$win.Height,$win.Top))
})
$timer=New-Object Windows.Threading.DispatcherTimer
$timer.Interval=[TimeSpan]::FromMilliseconds(12)
$timer.Add_Tick({
    $now=$clock.Elapsed.TotalSeconds
    $dt=$now-$state.prev
    $state.prev=$now
    if($state.run){$state.t+=[Math]::Min(.08,$dt)*$state.speed*$data.hz}
    if($state.t -ge $data.track.Count+42*$state.speed){$state.t=-24*$state.speed}
    $index=[int][Math]::Floor([Math]::Max(0.0,[Math]::Min([double]($data.track.Count-1),[double]$state.t)))
    if($index -eq $state.index){return}
    $state.index=$index
    $r=$data.track[$index]
    $uiActor.Source=$art[$r[0]]
    $uiTrail.Source=$fx[$r[0]]
    foreach($im in $uiActor,$uiTrail){
        [Windows.Controls.Canvas]::SetLeft($im,144+$r[1])
        [Windows.Controls.Canvas]::SetTop($im,244+$r[2])
    }
    $uiFloor.Width=76-$r[5]*.28
    [Windows.Controls.Canvas]::SetLeft($uiFloor,144+$r[3]-$uiFloor.Width/2)
})
$timer.Start()
try{[void]$win.ShowDialog()}finally{$timer.Stop();$clock.Stop()}
