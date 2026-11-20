
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn3Click(int param_1)

{
  char cVar1;
  undefined2 extraout_var;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar2;
  undefined4 uVar3;
  int iVar4;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uVar2 = 1;
  puStack_20 = &UNK_0069e4a7;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  FUN_00404894(&uStack_c);
  FUN_004095b4(*(undefined4 *)(param_1 + 0x490),&uStack_10);
  FUN_00404c90(uStack_10,&UNK_0069e4bc);
  if ((bool)uVar2) {
    FUN_00404c90(*(undefined4 *)(param_1 + 0x48c),*(undefined4 *)(param_1 + 0x488));
    if ((bool)uVar2) {
      FUN_0040492c(&uStack_c,*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x654));
    }
  }
  iVar4 = param_1 + 0x470;
  uVar3 = 0;
  cVar1 = FUN_007c8020(*(undefined4 *)PTR_DAT_00a7d6e4,param_1 + 0x480,&uStack_8,0,uStack_c);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x35c),uStack_8);
    uVar2 = *(int *)(param_1 + 0x470) == 0;
    if (*(int *)(param_1 + 0x470) < 1) {
      FUN_004095b4(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x654),&uStack_14);
      FUN_00404c90(uStack_c,uStack_14);
      if ((bool)uVar2) {
        FUN_0044ab1c(&UNK_0069e4cc,0,CONCAT22(extraout_var,_UNK_0069e4c0),0);
      }
    }
  }
  *in_FS_OFFSET = uVar3;
  FUN_004048b8(&uStack_14,4,iVar4,&UNK_0069e4ae);
  return;
}

