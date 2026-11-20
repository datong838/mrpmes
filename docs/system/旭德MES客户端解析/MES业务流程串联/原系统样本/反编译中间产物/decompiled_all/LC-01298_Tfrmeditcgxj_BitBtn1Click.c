
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn1Click(undefined4 param_1)

{
  int iVar1;
  
  iVar1 = FUN_0046a8f4(_UNK_0085f0fc,1,param_1);
  *piRam00a7e2d0 = iVar1;
  FUN_00451ab8(*(undefined4 *)(*piRam00a7e2d0 + 0x304),&UNK_005f0ca8);
  FUN_0046b72c(*piRam00a7e2d0,0);
  (**(code **)(*(int *)*piRam00a7e2d0 + 0xe8))();
  return;
}

